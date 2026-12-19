#!/usr/bin/env python3
"""
Architecture Knowledge Base Validator & Renderer (v3).

Validates docs/architecture/architecture.model.yaml against the active style profile
(profiles/<profile>/profile.yaml) and Feasible Infrastructure Inventory
(profiles/infrastructure-inventory.yaml), enforcing macro-foundation quality
gates from references/quality-gates.md:
  - Complete upfront macro-foundation (no incremental 'plannedDependencies' or 'Candidate')
  - Screaming Architecture & explicit boundaries (owns / excludes / invariants)
  - Entity & table ownership
  - Vertical Slice rules (including 'edge' slice vs Edge module semantics)
  - State Machine graph integrity (reachability, dead-ends, terminal states, slice binding)
  - Context Map dependencies, delivery modes, topological layers, and cycle detection
  - Cross-schema FK rules (RESTRICT, downward layer only)
  - Host composition (including edge-host 'inProcessModules') & outboundIntegrations
  - Security & trust boundaries (G7-SEC)
  - Feasible Infrastructure Inventory compliance (G7-INFRA)

Deterministic renderer (--render <dir>) generates zero-drift Markdown directly from YAML:
  - src-tree.md
  - scaffold-commands.md
  - features/{Module}.md
  - README.md

Usage:
    python validate_model.py path/to/architecture.model.yaml --strict
    python validate_model.py path/to/architecture.model.yaml --strict --render path/to/docs/architecture
    python validate_model.py path/to/architecture.model.yaml --allow-draft
    python validate_model.py path/to/architecture.model.yaml --strict --json
    python validate_model.py path/to/architecture.model.yaml --scaffold
    python validate_model.py path/to/architecture.model.yaml --mermaid
    python validate_model.py path/to/architecture.model.yaml --tree
    python validate_model.py path/to/architecture.model.yaml --states
    python validate_model.py path/to/architecture.model.yaml --state-machines
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from collections import defaultdict, deque
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any

try:
    import yaml
except ImportError as exc:  # pragma: no cover
    print("ERROR: PyYAML is required. Install with: pip install pyyaml", file=sys.stderr)
    raise SystemExit(2) from exc


VALID_MODULE_STATUSES = {"Confirmed", "Provisional"}
VALID_ADR_STATUSES = {"Proposed", "Accepted", "Superseded", "Deprecated"}
VALID_INFRA_STATUSES = {"Proposed", "Approved", "NeedsOperatorApproval"}

DEFAULT_OUTPUT_FILES: dict[str, str] = {
    "model": "architecture.model.yaml",
    "contextMap": "context-map.md",
    "moduleCatalog": "module-catalog.md",
    "entityOwnership": "entity-ownership.md",
    "stateMachines": "state-machines.md",
    "deploymentInfrastructure": "deployment-infrastructure.md",
    "openQuestions": "open-questions.md",
    "srcTree": "src-tree.md",
    "scaffoldCommands": "scaffold-commands.md",
    "featuresDir": "features",
    "decisionsDir": "decisions",
}


@dataclass
class Issue:
    severity: str  # ERROR | WARNING
    gate: str
    code: str
    message: str
    target: str = ""


def pascal_to_snake(name: str) -> str:
    s1 = re.sub(r"(.)([A-Z][a-z]+)", r"\1_\2", name)
    return re.sub(r"([a-z0-9])([A-Z])", r"\1_\2", s1).lower()


def load_yaml(path: Path) -> dict[str, Any]:
    with path.open("r", encoding="utf-8") as fh:
        data = yaml.safe_load(fh)
    if not isinstance(data, dict):
        raise ValueError(f"Expected YAML mapping at root of {path}")
    return data


def resolve_output_files(profile: dict[str, Any]) -> dict[str, str]:
    merged = dict(DEFAULT_OUTPUT_FILES)
    cfg = profile.get("outputFiles")
    if isinstance(cfg, dict):
        for k, v in cfg.items():
            if isinstance(v, str) and v.strip():
                merged[k] = v.strip()
    return merged


def resolve_profile(model: dict[str, Any], explicit_profile: str | None) -> tuple[dict[str, Any], Path]:
    script_dir = Path(__file__).resolve().parent
    profiles_root = script_dir.parent / "profiles"

    declared = (model.get("meta") or {}).get("profile")
    legacy = "dotnet-modular-vsa"
    if declared == legacy or explicit_profile == legacy:
        raise ValueError(
            "Migrate the legacy .NET model before validation: use python-fastapi-modular-vsa "
            "or python-django-modular-vsa, replace the runtime inventory item with 'python', "
            "and update host and contract examples using the skill README."
        )

    profile_id = explicit_profile or declared or "python-fastapi-modular-vsa"
    path = Path(profile_id)
    candidate = path if explicit_profile and path.is_file() else profiles_root / profile_id / "profile.yaml"
    if not candidate.is_file():
        raise FileNotFoundError(f"Profile not found: {profile_id}")
    profile = load_yaml(candidate)
    if profile.get("framework") not in {"fastapi", "django"}:
        raise ValueError(f"Profile '{profile_id}' must specify framework: fastapi or django")
    return profile, candidate.parent


def resolve_inventory(profile: dict[str, Any], profile_dir: Path, explicit_inventory: str | None) -> dict[str, Any] | None:
    if explicit_inventory:
        p = Path(explicit_inventory)
        if not p.is_file():
            raise FileNotFoundError(f"Infrastructure inventory not found: {explicit_inventory}")
        return load_yaml(p)

    inv_rel = profile.get("infrastructureInventory")
    if not inv_rel:
        return None
    candidate = profile_dir / inv_rel
    if not candidate.is_file():
        return None
    return load_yaml(candidate)


def detect_cycles(nodes: list[str], edges: list[tuple[str, str]]) -> list[list[str]]:
    adj: dict[str, list[str]] = defaultdict(list)
    for u, v in edges:
        adj[u].append(v)

    state: dict[str, int] = {n: 0 for n in nodes}  # 0=unvisited, 1=visiting, 2=done
    parent_stack: list[str] = []
    cycles: list[list[str]] = []

    def dfs(u: str) -> None:
        state[u] = 1
        parent_stack.append(u)
        for v in adj.get(u, []):
            if v not in state:
                continue
            if state[v] == 1:
                idx = parent_stack.index(v)
                cycles.append(parent_stack[idx:] + [v])
            elif state[v] == 0:
                dfs(v)
        parent_stack.pop()
        state[u] = 2

    for n in nodes:
        if state[n] == 0:
            dfs(n)
    return cycles


def compute_min_layers(nodes: list[str], edges: list[tuple[str, str]]) -> dict[str, int]:
    """Compute minimal topological layer (1-based) where an edge consumer -> producer means layer(consumer) > layer(producer)."""
    rev_adj: dict[str, list[str]] = defaultdict(list)
    indegree: dict[str, int] = {n: 0 for n in nodes}
    for consumer, producer in edges:
        if consumer in indegree and producer in indegree:
            rev_adj[producer].append(consumer)
            indegree[consumer] += 1

    queue = deque([n for n, d in indegree.items() if d == 0])
    layers: dict[str, int] = {n: 1 for n in nodes}

    while queue:
        curr = queue.popleft()
        for dependent in rev_adj.get(curr, []):
            layers[dependent] = max(layers[dependent], layers[curr] + 1)
            indegree[dependent] -= 1
            if indegree[dependent] == 0:
                queue.append(dependent)
    return layers


def _dep_endpoints(dep: dict[str, Any]) -> tuple[str, str]:
    """Return (consumer, producer), preferring consumer/producer with fallback to from/to."""
    consumer = dep.get("consumer") if "consumer" in dep else dep.get("from")
    producer = dep.get("producer") if "producer" in dep else dep.get("to")
    return (consumer or "", producer or "")


def _declared_contract_members(module: dict[str, Any]) -> list[str]:
    contracts = module.get("contracts")
    if not isinstance(contracts, dict):
        return []
    name = module.get("name", "")
    facade = contracts.get("facade") or f"{name}Contracts"
    declared: list[str] = []
    for bucket in ("commands", "queries"):
        for item in contracts.get(bucket) or []:
            method_name = str(item).split("(")[0].strip()
            declared.append(method_name)
            declared.append(f"{facade}.{method_name}")
    for ev in contracts.get("events") or []:
        declared.append(str(ev).strip())
    return declared


def validate(
    model: dict[str, Any],
    profile: dict[str, Any],
    inventory: dict[str, Any] | None = None,
    *,
    allow_draft: bool = False,
) -> list[Issue]:
    issues: list[Issue] = []

    def err(gate: str, code: str, message: str, target: str = "") -> None:
        issues.append(Issue("ERROR", gate, code, message, target))

    def warn(gate: str, code: str, message: str, target: str = "") -> None:
        issues.append(Issue("WARNING", gate, code, message, target))

    naming = profile.get("naming") or {}
    mod_re = re.compile(naming.get("modulePattern", r"^[A-Z][A-Za-z0-9]+$"))
    slice_re = re.compile(naming.get("slicePattern", r"^[A-Z][A-Za-z0-9]+$"))
    state_re = re.compile(naming.get("statePattern", r"^[A-Z][A-Za-z0-9]+$"))
    trigger_re = re.compile(naming.get("triggerPattern", r"^[A-Z][A-Za-z0-9]+$"))
    forbidden_mod_names = set(naming.get("forbiddenModuleNames") or [])
    reserved_mod_names = set(naming.get("reservedModuleNames") or [])
    forbidden_tokens = list(naming.get("forbiddenNameTokens") or [])
    generic_verbs = list(naming.get("genericSliceVerbs") or [])

    schema_cfg = profile.get("schema") or {}
    allowed_on_delete = set(schema_cfg.get("crossSchemaOnDelete") or ["RESTRICT"])
    slice_types_cfg: dict[str, Any] = profile.get("sliceTypes") or {}
    sm_cfg = profile.get("stateMachine") or {}
    forbidden_sm_slice_types = set(sm_cfg.get("forbiddenTransitionSliceTypes") or ["read"])

    allowed_dep_kinds = set(profile.get("dependencyKinds") or ["command", "query", "event"])
    allowed_subdomains = set(profile.get("subdomainTypes") or ["core", "supporting", "generic"])
    allowed_patterns = set(profile.get("contextMapPatterns") or ["OHS-PL", "Customer-Supplier", "ACL", "Conformist"])
    allowed_delivery = set(profile.get("deliveryModes") or ["sync", "async-outbox"])
    allowed_host_kinds = set(profile.get("hostKinds") or ["api", "edge", "worker", "migrator"])

    # --- Anti-Incremental Gate (Macro-Foundation Only) ---
    if "plannedDependencies" in model:
        err(
            "G5",
            "NO_INCREMENTAL_PLANNING",
            "Incremental 'plannedDependencies' is forbidden. Model the complete macro-foundation in 'dependencies'; track uncertain external contract details via accepted assumptions (A-XXX) and openQuestions (Q-XXX).",
            "plannedDependencies",
        )

    # --- Meta ---
    meta = model.get("meta") or {}
    solution = meta.get("solution")
    if not solution or not isinstance(solution, str) or not mod_re.match(solution):
        err("G2", "META_SOLUTION", "meta.solution must be a valid PascalCase identifier.", "meta.solution")

    modules_list = model.get("modules") or []
    state_machines_list = model.get("stateMachines") or []
    deps_list = model.get("dependencies") or []
    fks_list = model.get("foreignKeys") or []
    hosts_list = model.get("hosts") or []
    infra_cfg = model.get("infrastructure")
    security_cfg = model.get("security")
    adrs_list = model.get("adrs") or []

    # --- G2, G3, G4: Modules, Boundaries, Entities, Slices ---
    modules_by_name: dict[str, dict[str, Any]] = {}
    entity_owners: dict[str, str] = {}
    module_entities: dict[str, set[str]] = defaultdict(set)
    table_owners: dict[tuple[str, str], str] = {}
    module_tables: dict[str, set[str]] = defaultdict(set)
    module_slices: dict[str, dict[str, dict[str, Any]]] = defaultdict(dict)

    for m in modules_list:
        if not isinstance(m, dict):
            err("G2", "MODULE_TYPE", "Each item in modules must be a mapping.")
            continue
        name = m.get("name", "")
        if not name or not isinstance(name, str):
            err("G2", "MODULE_NAME_MISSING", "Module is missing a 'name'.")
            continue
        if name in modules_by_name:
            err("G2", "MODULE_DUPLICATE", f"Duplicate module name '{name}'.", name)
            continue
        modules_by_name[name] = m

        if "." in name or not mod_re.match(name):
            err("G2", "MODULE_NAME_PATTERN", f"Module '{name}' must be PascalCase with no dots or prefixes.", name)
        if name in reserved_mod_names:
            err("G2", "MODULE_RESERVED", f"'{name}' is reserved (technical kernel) and must not be listed as a business module.", name)
        elif name in forbidden_mod_names:
            err("G2", "MODULE_FORBIDDEN_NAME", f"Module name '{name}' is forbidden (horizontal/technical/generic name).", name)

        for tok in forbidden_tokens:
            if tok in name:
                warn("G2", "MODULE_FORBIDDEN_TOKEN", f"Module '{name}' contains vague token '{tok}'.", name)

        status = m.get("status")
        if status == "Candidate":
            err(
                "G2",
                "NO_INCREMENTAL_PLANNING",
                f"Module '{name}' uses deprecated incremental status 'Candidate'. Resolve all business modules as part of the macro-foundation.",
                name,
            )
        elif status not in VALID_MODULE_STATUSES:
            err("G2", "MODULE_STATUS", f"Module '{name}' has invalid status '{status}'. Allowed: {sorted(VALID_MODULE_STATUSES)}.", name)
        elif status != "Confirmed" and not allow_draft:
            err(
                "G2",
                "MACRO_FOUNDATION_INCOMPLETE",
                f"Module '{name}' is '{status}'. Complete macro-foundation requires all business modules to be 'Confirmed' before commit (use --allow-draft only for work-in-progress validation).",
                name,
            )

        subdomain = m.get("subdomain")
        if subdomain is not None and subdomain != "":
            if subdomain not in allowed_subdomains:
                err("G2", "MODULE_INVALID_SUBDOMAIN", f"Module '{name}' has invalid subdomain '{subdomain}'. Allowed: {sorted(allowed_subdomains)}.", name)
        elif status == "Confirmed":
            warn("G2", "MODULE_SUBDOMAIN_MISSING", f"Confirmed module '{name}' should classify 'subdomain' ({sorted(allowed_subdomains)}).", name)

        blocking_qs = m.get("blockingQuestions") or []
        if status == "Confirmed" and blocking_qs:
            q_list = ", ".join(str(q) for q in blocking_qs)
            err("G1", "CONFIRMED_HAS_BLOCKING_Q", f"Confirmed module '{name}' is blocked by open Blocking question(s): {q_list}.", name)

        purpose = (m.get("purpose") or "").strip()
        if status == "Confirmed" and not purpose:
            warn("G2", "MODULE_PURPOSE_MISSING", f"Confirmed module '{name}' should have a single-sentence 'purpose'.", name)

        # Explicit boundaries check
        boundaries = m.get("boundaries")
        if status == "Confirmed":
            if not isinstance(boundaries, dict):
                err("G2", "MODULE_BOUNDARIES_MISSING", f"Confirmed module '{name}' must define 'boundaries' with non-empty 'owns' and 'excludes'.", name)
            else:
                owns = [x for x in (boundaries.get("owns") or []) if str(x).strip()]
                excludes = [x for x in (boundaries.get("excludes") or []) if str(x).strip()]
                invariants = [x for x in (boundaries.get("invariants") or []) if str(x).strip()]
                if not owns or not excludes:
                    err("G2", "MODULE_BOUNDARIES_MISSING", f"Confirmed module '{name}' must define both non-empty 'boundaries.owns' and 'boundaries.excludes'.", name)
                if not invariants:
                    warn("G2", "MODULE_INVARIANTS_MISSING", f"Confirmed module '{name}' should list at least one entry in 'boundaries.invariants'.", name)

        if not m.get("sources"):
            warn("G1", "MODULE_NO_SOURCE", f"Module '{name}' has no 'sources' traceability.", name)

        # Outbound integrations shape check
        outbound = m.get("outboundIntegrations")
        if outbound is not None and not isinstance(outbound, list):
            err("G2", "OUTBOUND_INTEGRATIONS_TYPE", f"Module '{name}' field 'outboundIntegrations' must be a list.", name)

        layer = m.get("layer")
        if status == "Confirmed":
            if not isinstance(layer, int) or isinstance(layer, bool) or layer < 1:
                err("G2", "MODULE_LAYER_INVALID", f"Confirmed module '{name}' must have an integer layer >= 1.", name)
        elif layer is not None and (not isinstance(layer, int) or isinstance(layer, bool) or layer < 1):
            err("G2", "MODULE_LAYER_INVALID", f"Module '{name}' has invalid layer '{layer}'.", name)

        data_owning = m.get("dataOwning")
        if not isinstance(data_owning, bool):
            err("G2", "MODULE_DATA_OWNING_BOOL", f"Module '{name}' must specify boolean 'dataOwning'.", name)
            data_owning = False

        schema = m.get("schema")
        entities = m.get("entities") or []
        if data_owning:
            expected_schema = pascal_to_snake(name)
            if not schema:
                err("G2", "SCHEMA_MISSING", f"Data-owning module '{name}' must specify 'schema' (expected '{expected_schema}').", name)
            elif schema_cfg.get("case") == "snake_case" and schema != expected_schema:
                err("G2", "SCHEMA_MISMATCH", f"Module '{name}' schema '{schema}' must equal snake_case module name '{expected_schema}'.", name)
        else:
            if schema:
                err("G2", "DATALESS_HAS_SCHEMA", f"Data-less module '{name}' must not declare a schema ('{schema}').", name)
            if entities:
                err("G2", "DATALESS_HAS_ENTITIES", f"Data-less module '{name}' must not own persisted entities.", name)
            if not (m.get("dataLessJustification") or "").strip():
                err("G2", "DATALESS_NO_JUSTIFICATION", f"Data-less module '{name}' must include 'dataLessJustification'.", name)

        # Entities (G3)
        for ent in entities:
            if not isinstance(ent, dict):
                err("G3", "ENTITY_TYPE", f"Entity in module '{name}' must be a mapping.", name)
                continue
            ename = ent.get("name", "")
            etable = ent.get("table", "")
            if not ename:
                err("G3", "ENTITY_NAME_MISSING", f"Entity in module '{name}' is missing 'name'.", name)
            else:
                if ename in entity_owners:
                    err("G3", "ENTITY_DUPLICATE_OWNER", f"Entity '{ename}' is owned by both '{entity_owners[ename]}' and '{name}'.", ename)
                else:
                    entity_owners[ename] = name
                module_entities[name].add(ename)

            if not etable:
                err("G3", "TABLE_NAME_MISSING", f"Entity '{ename}' in module '{name}' is missing 'table'.", f"{name}.{ename}")
            else:
                key = (schema or "", etable)
                if key in table_owners and table_owners[key] != name:
                    err("G3", "TABLE_DUPLICATE_OWNER", f"Table '{schema}.{etable}' is claimed by multiple modules.", f"{schema}.{etable}")
                table_owners[key] = name
                module_tables[name].add(etable)

            if not ent.get("sources"):
                warn("G1", "ENTITY_NO_SOURCE", f"Entity '{ename}' in '{name}' has no 'sources' traceability.", f"{name}.{ename}")

        # Slices (G4)
        slices = m.get("slices") or []
        if status == "Confirmed" and len(slices) == 0:
            err("G2", "CONFIRMED_NO_SLICES", f"Confirmed module '{name}' must define at least one slice.", name)

        declared_members = _declared_contract_members(m)
        is_edge_mod = bool(m.get("isEdge"))
        seen_slices: set[str] = set()

        for sl in slices:
            if not isinstance(sl, dict):
                err("G4", "SLICE_TYPE", f"Slice in module '{name}' must be a mapping.", name)
                continue
            sname = sl.get("name", "")
            stype = sl.get("type", "")
            sl_status = sl.get("status")
            target = f"{name}.{sname}"
            if not sname:
                err("G4", "SLICE_NAME_MISSING", f"Slice in module '{name}' is missing 'name'.", name)
                continue
            if sname in seen_slices:
                err("G4", "SLICE_DUPLICATE", f"Duplicate slice '{sname}' inside module '{name}'.", target)
            seen_slices.add(sname)
            module_slices[name][sname] = sl

            if sl_status and sl_status != "Confirmed" and not allow_draft:
                err(
                    "G4",
                    "SLICE_NOT_CONFIRMED",
                    f"Slice '{target}' has status '{sl_status}'. Complete macro-foundation requires all slices to be 'Confirmed' before commit (use --allow-draft for WIP).",
                    target,
                )

            if not slice_re.match(sname):
                err("G4", "SLICE_NAME_PATTERN", f"Slice '{target}' must be PascalCase.", target)

            for verb in generic_verbs:
                if sname == verb or (sname.startswith(verb) and len(sname) > len(verb) and sname[len(verb)].isupper()):
                    warn("G4", "SLICE_GENERIC_VERB", f"Slice '{target}' starts with generic verb '{verb}'. Prefer a domain-specific use-case verb.", target)

            for tok in forbidden_tokens:
                if tok in sname:
                    warn("G4", "SLICE_FORBIDDEN_TOKEN", f"Slice '{target}' contains vague token '{tok}'.", target)

            if stype not in slice_types_cfg:
                err("G4", "SLICE_INVALID_TYPE", f"Slice '{target}' has invalid type '{stype}'. Allowed: {sorted(slice_types_cfg.keys())}.", target)
            elif stype == "edge":
                if is_edge_mod:
                    err(
                        "G4",
                        "EDGE_SLICE_ON_EDGE_MODULE",
                        f"Module '{name}' has isEdge: true; its incoming partner endpoints use type 'command' or 'read' (with delivery/). Type 'edge' belongs on domain modules invoked via contracts/.",
                        target,
                    )
                elif not m.get("exposesContracts"):
                    err(
                        "G4",
                        "EDGE_SLICE_NO_CONTRACTS",
                        f"Slice '{target}' has type 'edge' which requires owning module '{name}' to set exposesContracts: true.",
                        target,
                    )
                elif declared_members:
                    candidates = {sname, pascal_to_snake(sname)}
                    if candidates.isdisjoint(declared_members):
                        warn(
                            "G4",
                            "EDGE_SLICE_UNDECLARED_CONTRACT",
                            f"Edge-triggered slice '{target}' is not listed under {name}.contracts (commands/queries).",
                            target,
                        )

            if "workerOnly" in sl:
                worker_only = sl.get("workerOnly")
                if not isinstance(worker_only, bool):
                    err("G4", "SLICE_WORKER_ONLY_TYPE", f"Slice '{target}' field 'workerOnly' must be a boolean.", target)
                elif worker_only:
                    if stype == "read":
                        err("G4", "WORKER_ONLY_READ_SLICE", f"Slice '{target}' sets workerOnly: true which is not valid for 'read' slices.", target)
                    elif stype == "edge":
                        err("G4", "WORKER_ONLY_EDGE_SLICE", f"Slice '{target}' cannot be both type 'edge' and workerOnly: true.", target)

            if not sl.get("traces"):
                warn("G1", "SLICE_NO_TRACES", f"Slice '{target}' has no 'traces' (Discovery/Brief/Pitch).", target)

    # --- G4-SM: State Machines ---
    seen_sm_names: set[str] = set()
    for sm in state_machines_list:
        if not isinstance(sm, dict):
            err("G4-SM", "SM_TYPE", "Each item in stateMachines must be a mapping.")
            continue
        sm_name = sm.get("name", "")
        owner = sm.get("ownerModule", "")
        aggregate = sm.get("aggregate", "")
        target = sm_name or f"{owner}.{aggregate}"

        if not sm_name:
            err("G4-SM", "SM_NAME_MISSING", "State machine is missing 'name'.", target)
        elif sm_name in seen_sm_names:
            err("G4-SM", "SM_DUPLICATE_NAME", f"Duplicate state machine name '{sm_name}'.", sm_name)
        else:
            seen_sm_names.add(sm_name)

        owner_mod = modules_by_name.get(owner)
        if not owner_mod:
            err("G4-SM", "SM_UNKNOWN_MODULE", f"State machine '{target}' references unknown ownerModule '{owner}'.", target)
        else:
            if not owner_mod.get("dataOwning"):
                err("G4-SM", "SM_DATALESS_OWNER", f"State machine '{target}' ownerModule '{owner}' is data-less.", target)
            if not aggregate or aggregate not in module_entities[owner]:
                err("G4-SM", "SM_UNKNOWN_ENTITY", f"State machine '{target}' aggregate '{aggregate}' is not an entity owned by '{owner}'.", target)

        states = list(sm.get("states") or [])
        state_set = set(states)
        if not states:
            err("G4-SM", "SM_STATES_EMPTY", f"State machine '{target}' must define non-empty 'states'.", target)
            continue

        for st in states:
            if not isinstance(st, str) or not state_re.match(st):
                err("G4-SM", "SM_STATE_PATTERN", f"State '{st}' in '{target}' must be PascalCase.", target)

        initial = sm.get("initialState", "")
        if initial not in state_set:
            err("G4-SM", "SM_INVALID_INITIAL", f"State machine '{target}' initialState '{initial}' is not in states.", target)

        terminal_states = list(sm.get("terminalStates") or [])
        terminal_set = set(terminal_states)
        for ts in terminal_states:
            if ts not in state_set:
                err("G4-SM", "SM_TERMINAL_INVALID", f"Terminal state '{ts}' in '{target}' is not in states.", target)

        transitions = list(sm.get("transitions") or [])
        outgoing: dict[str, list[str]] = defaultdict(list)
        seen_pair_guards: dict[tuple[str, str], list[list[str]]] = defaultdict(list)

        for tr in transitions:
            if not isinstance(tr, dict):
                err("G4-SM", "SM_TRANSITION_TYPE", f"Transition in '{target}' must be a mapping.", target)
                continue
            frm = tr.get("from", "")
            to = tr.get("to", "")
            trig = tr.get("trigger", "")
            sl_name = tr.get("slice", "")
            guards = [str(g).strip() for g in (tr.get("guards") or []) if str(g).strip()]
            tr_target = f"{target}:{frm}--{trig}->{to}"

            if frm not in state_set:
                err("G4-SM", "SM_INVALID_TRANSITION_STATE", f"Transition source state '{frm}' is not declared in '{target}'.", tr_target)
            if to not in state_set:
                err("G4-SM", "SM_INVALID_TRANSITION_STATE", f"Transition target state '{to}' is not declared in '{target}'.", tr_target)
            if not trig or not isinstance(trig, str) or not trigger_re.match(trig):
                err("G4-SM", "SM_TRIGGER_PATTERN", f"Transition trigger '{trig}' in '{target}' must be PascalCase.", tr_target)
            if frm in terminal_set:
                err("G4-SM", "SM_TERMINAL_HAS_OUTGOING", f"Terminal state '{frm}' in '{target}' cannot have outgoing transition '{trig}'.", tr_target)

            if owner_mod:
                sl_obj = module_slices[owner].get(sl_name)
                if not sl_name or not sl_obj:
                    err("G4-SM", "SM_UNKNOWN_SLICE", f"Transition '{tr_target}' references unknown slice '{sl_name}' in module '{owner}'.", tr_target)
                elif sl_obj.get("type") in forbidden_sm_slice_types:
                    err("G4-SM", "SM_READ_SLICE_TRANSITION", f"Transition '{tr_target}' cannot be triggered by '{sl_obj.get('type')}' slice '{sl_name}'.", tr_target)

            if frm in state_set and to in state_set:
                outgoing[frm].append(to)
                pair = (frm, trig)
                existing_guards = seen_pair_guards[pair]
                if existing_guards:
                    if not guards or any(len(g) == 0 or g == guards for g in existing_guards):
                        err("G4-SM", "SM_DUPLICATE_TRANSITION", f"Duplicate transition ({frm}, {trig}) in '{target}' without distinct non-empty guards.", tr_target)
                existing_guards.append(guards)

        # Reachability check from initialState
        if initial in state_set:
            visited: set[str] = {initial}
            q = deque([initial])
            while q:
                curr = q.popleft()
                for nxt in outgoing.get(curr, []):
                    if nxt not in visited:
                        visited.add(nxt)
                        q.append(nxt)
            for st in states:
                if st not in visited:
                    err("G4-SM", "SM_UNREACHABLE_STATE", f"State '{st}' in '{target}' is unreachable from initialState '{initial}'.", target)

        # Dead-end check for non-terminal states
        for st in states:
            if st not in terminal_set and len(outgoing.get(st, [])) == 0:
                err("G4-SM", "SM_DEAD_END_STATE", f"Non-terminal state '{st}' in '{target}' has no outgoing transitions (dead-end).", target)

        if not sm.get("sources"):
            warn("G1", "SM_NO_SOURCE", f"State machine '{target}' has no 'sources' traceability.", target)

    # --- G5: Context Map Dependencies & DAG ---
    incoming_consumers: dict[str, set[str]] = defaultdict(set)
    sync_producers_by_consumer: dict[str, set[str]] = defaultdict(set)
    graph_edges: list[tuple[str, str]] = []

    for dep in deps_list:
        if not isinstance(dep, dict):
            err("G5", "DEP_TYPE", "Each item in dependencies must be a mapping.")
            continue
        consumer, producer = _dep_endpoints(dep)
        kind = dep.get("kind", "")
        delivery = dep.get("delivery", "")
        pattern = dep.get("pattern", "")
        member = dep.get("member", "")
        target = f"{consumer}->{producer}"

        if consumer not in modules_by_name:
            err("G5", "DEP_UNKNOWN_FROM", f"Dependency consumer module '{consumer}' does not exist.", target)
            continue
        if producer not in modules_by_name:
            err("G5", "DEP_UNKNOWN_TO", f"Dependency producer module '{producer}' does not exist.", target)
            continue
        if consumer == producer:
            err("G5", "DEP_SELF", f"Module '{consumer}' cannot depend on itself.", target)
            continue
        if kind not in allowed_dep_kinds:
            err("G5", "DEP_INVALID_KIND", f"Dependency '{target}' has invalid kind '{kind}'. Allowed: {sorted(allowed_dep_kinds)}.", target)

        if not delivery:
            err("G5", "DEP_DELIVERY_MISSING", f"Dependency '{target}' must specify 'delivery' ({sorted(allowed_delivery)}).", target)
        elif delivery not in allowed_delivery:
            err("G5", "DEP_INVALID_DELIVERY", f"Dependency '{target}' has invalid delivery '{delivery}'. Allowed: {sorted(allowed_delivery)}.", target)
        elif kind == "event" and delivery != "async-outbox":
            err("G5", "EVENT_MUST_BE_ASYNC_OUTBOX", f"Event dependency '{target}' must use delivery 'async-outbox' (got '{delivery}').", target)

        if not pattern:
            warn("G5", "DEP_PATTERN_MISSING", f"Dependency '{target}' should specify Context Map 'pattern' ({sorted(allowed_patterns)}).", target)
        elif pattern not in allowed_patterns:
            err("G5", "DEP_INVALID_PATTERN", f"Dependency '{target}' has invalid Context Map pattern '{pattern}'. Allowed: {sorted(allowed_patterns)}.", target)

        graph_edges.append((consumer, producer))
        incoming_consumers[producer].add(consumer)
        if delivery == "sync":
            sync_producers_by_consumer[consumer].add(producer)

        m_consumer = modules_by_name[consumer]
        m_producer = modules_by_name[producer]

        if m_consumer.get("status") == "Confirmed" and m_producer.get("status") != "Confirmed":
            err("G2", "CONFIRMED_DEPENDS_ON_UNCONFIRMED", f"Confirmed module '{consumer}' cannot depend on non-Confirmed module '{producer}' ({m_producer.get('status')}).", target)

        if not m_producer.get("exposesContracts"):
            err("G5", "DEP_TARGET_NO_CONTRACTS", f"Dependency '{target}' targets producer '{producer}', which has exposesContracts: false.", target)

        l_consumer = m_consumer.get("layer")
        l_producer = m_producer.get("layer")
        if isinstance(l_consumer, int) and isinstance(l_producer, int) and l_consumer <= l_producer:
            err("G5", "DEP_LAYER_VIOLATION", f"Dependency '{target}' violates topological layer order: consumer {consumer} (L{l_consumer}) -> producer {producer} (L{l_producer}). Consumer layer must be strictly higher.", target)

        if not dep.get("sources"):
            warn("G1", "DEP_NO_SOURCE", f"Dependency '{target}' has no 'sources' traceability.", target)

        declared = _declared_contract_members(m_producer)
        if member and declared and member not in declared:
            warn("G5", "DEP_MEMBER_UNDECLARED", f"Dependency '{target}' references member '{member}', which is not listed in {producer}.contracts.", target)

    # Consumer-driven Contracts check
    for name, m in modules_by_name.items():
        if m.get("status") == "Confirmed" and m.get("exposesContracts") and len(incoming_consumers[name]) == 0:
            err("G5", "CONTRACTS_NO_CONSUMERS", f"Module '{name}' sets exposesContracts: true but has zero consumers (violates consumer-driven Contracts rule).", name)

    # --- G6: Foreign Keys ---
    for fk in fks_list:
        if not isinstance(fk, dict):
            err("G6", "FK_TYPE", "Each item in foreignKeys must be a mapping.")
            continue
        frm = fk.get("fromModule", "")
        to = fk.get("toModule", "")
        ftable = fk.get("fromTable", "")
        ttable = fk.get("toTable", "")
        on_delete = str(fk.get("onDelete", "")).upper()
        target = f"{frm}.{ftable}->{to}.{ttable}"

        if frm not in modules_by_name:
            err("G6", "FK_UNKNOWN_FROM", f"FK source module '{frm}' does not exist.", target)
            continue
        if to not in modules_by_name:
            err("G6", "FK_UNKNOWN_TO", f"FK target module '{to}' does not exist.", target)
            continue
        if frm == to:
            warn("G6", "FK_SAME_MODULE", f"FK '{target}' is within the same module; foreignKeys section is for cross-schema FKs.", target)
            continue

        m_from = modules_by_name[frm]
        m_to = modules_by_name[to]
        if not m_from.get("dataOwning"):
            err("G6", "FK_FROM_DATALESS", f"FK source module '{frm}' is data-less.", target)
        if not m_to.get("dataOwning"):
            err("G6", "FK_TO_DATALESS", f"FK target module '{to}' is data-less.", target)

        if ftable and module_tables[frm] and ftable not in module_tables[frm]:
            err("G6", "FK_FROM_TABLE_UNKNOWN", f"FK source table '{ftable}' is not owned by module '{frm}'.", target)
        if ttable and module_tables[to] and ttable not in module_tables[to]:
            err("G6", "FK_TO_TABLE_UNKNOWN", f"FK target table '{ttable}' is not owned by module '{to}'.", target)

        if on_delete not in allowed_on_delete:
            err("G6", "FK_ON_DELETE", f"Cross-schema FK '{target}' has onDelete='{on_delete}'. Allowed: {sorted(allowed_on_delete)} (CASCADE is forbidden).", target)

        l_from = m_from.get("layer")
        l_to = m_to.get("layer")
        if isinstance(l_from, int) and isinstance(l_to, int) and l_from <= l_to:
            err("G6", "FK_LAYER_VIOLATION", f"Cross-schema FK '{target}' violates layer order: {frm} (L{l_from}) -> {to} (L{l_to}).", target)

        graph_edges.append((frm, to))

    # --- Cycle detection across combined dependency + FK graph ---
    cycles = detect_cycles(list(modules_by_name.keys()), graph_edges)
    for cyc in cycles:
        err("G5", "DEPENDENCY_CYCLE", f"Circular dependency detected: {' -> '.join(cyc)}.", cyc[0])

    # Check minimal topological layer
    if not cycles:
        min_layers = compute_min_layers(list(modules_by_name.keys()), graph_edges)
        for name, m in modules_by_name.items():
            declared_layer = m.get("layer")
            if isinstance(declared_layer, int) and declared_layer < min_layers[name]:
                err("G5", "LAYER_BELOW_MINIMUM", f"Module '{name}' has layer {declared_layer}, but its dependencies require at least layer {min_layers[name]}.", name)

    # --- G7: Hosts & inProcessModules ---
    host_names: set[str] = set()
    hosted_modules: set[str] = set()
    migrator_modules: set[str] = set()
    worker_modules: set[str] = set()
    has_api_host = False

    for h in hosts_list:
        if not isinstance(h, dict):
            err("G7", "HOST_TYPE", "Each item in hosts must be a mapping.")
            continue
        hname = h.get("name", "")
        hkind = h.get("kind", "")
        if hname:
            host_names.add(hname)
        if hkind == "api":
            has_api_host = True
        if hkind not in allowed_host_kinds:
            err("G7", "HOST_INVALID_KIND", f"Host '{hname}' has invalid kind '{hkind}'. Allowed: {sorted(allowed_host_kinds)}.", hname)

        entry_mods = list(h.get("modules") or [])
        in_process_raw = h.get("inProcessModules") or []
        if not isinstance(in_process_raw, list):
            err("G7", "HOST_INPROCESS_TYPE", f"Host '{hname}' field 'inProcessModules' must be a list.", hname)
            in_process_mods: list[str] = []
        else:
            in_process_mods = list(in_process_raw)

        for mod_name in entry_mods:
            if mod_name not in modules_by_name:
                err("G7", "HOST_UNKNOWN_MODULE", f"Host '{hname}' references unknown module '{mod_name}'.", hname)
                continue
            hosted_modules.add(mod_name)
            if hkind == "migrator":
                migrator_modules.add(mod_name)
            if hkind == "worker":
                worker_modules.add(mod_name)
            m = modules_by_name[mod_name]
            if m.get("isEdge") and hkind != "edge":
                warn("G7", "EDGE_MODULE_WRONG_HOST", f"Edge module '{mod_name}' is hosted on non-edge host '{hname}' (kind='{hkind}').", mod_name)
            if not m.get("isEdge") and hkind == "edge":
                warn("G7", "NON_EDGE_ON_EDGE_HOST", f"Non-edge module '{mod_name}' is listed directly on edge host '{hname}'. Use 'inProcessModules' for domain modules invoked in-process by the Edge module.", mod_name)

        in_process_set: set[str] = set()
        for mod_name in in_process_mods:
            if mod_name not in modules_by_name:
                err("G7", "HOST_UNKNOWN_INPROCESS_MODULE", f"Host '{hname}' inProcessModules references unknown module '{mod_name}'.", hname)
                continue
            in_process_set.add(mod_name)
            if hkind == "migrator":
                migrator_modules.add(mod_name)
            if hkind == "worker":
                worker_modules.add(mod_name)

        if hkind == "edge":
            for mod_name in entry_mods:
                m = modules_by_name.get(mod_name)
                if m and m.get("isEdge"):
                    for prod in sorted(sync_producers_by_consumer.get(mod_name, set())):
                        if prod not in in_process_set:
                            warn(
                                "G7",
                                "EDGE_HOST_MISSING_INPROCESS_DEP",
                                f"Edge host '{hname}' hosts '{mod_name}' which has a sync dependency on '{prod}', but '{prod}' is not listed in '{hname}.inProcessModules'.",
                                hname,
                            )

    for name, m in modules_by_name.items():
        if m.get("status") == "Confirmed":
            if name not in hosted_modules:
                err("G7", "MODULE_NOT_HOSTED", f"Confirmed module '{name}' is not assigned to any host.", name)
            if m.get("dataOwning") and migrator_modules and name not in migrator_modules:
                warn("G7", "MODULE_NOT_IN_MIGRATOR", f"Confirmed data-owning module '{name}' is not listed in the migrator host.", name)
        for sl in m.get("slices") or []:
            if isinstance(sl, dict) and sl.get("workerOnly") is True and name not in worker_modules:
                sname = sl.get("name", "")
                err(
                    "G7",
                    "WORKER_SLICE_MODULE_NOT_IN_WORKER",
                    f"Module '{name}' defines workerOnly slice '{sname}' but is not listed on any 'worker' host.",
                    f"{name}.{sname}",
                )

    # --- G7-SEC: Security & Trust Boundaries ---
    has_edge_module = any(bool(m.get("isEdge")) for m in modules_by_name.values())
    valid_security_owners = set(modules_by_name.keys()) | host_names

    if not isinstance(security_cfg, dict):
        if has_edge_module:
            err("G7-SEC", "SECURITY_PARTNER_TRUST_MISSING", "Model defines an Edge module (isEdge: true) but lacks 'security.partnerTrust' trust boundary definition.", "security.partnerTrust")
        if has_api_host:
            warn("G7-SEC", "SECURITY_SECTION_MISSING", "Model defines an API host but lacks 'security' section (humanAccess, audit).", "security")
    else:
        if has_edge_module:
            pt = security_cfg.get("partnerTrust")
            if not isinstance(pt, dict) or not (pt.get("policy") or "").strip() or not (pt.get("owner") or "").strip():
                err("G7-SEC", "SECURITY_PARTNER_TRUST_MISSING", "Model defines an Edge module but 'security.partnerTrust' must specify non-empty 'owner' and 'policy'.", "security.partnerTrust")
            else:
                if pt.get("owner") not in valid_security_owners:
                    err("G7-SEC", "SECURITY_INVALID_OWNER", f"'security.partnerTrust.owner' ('{pt.get('owner')}') must match a defined module or host name.", "security.partnerTrust.owner")
                rej_audit = pt.get("rejectionAudit")
                has_rej_audit = (isinstance(rej_audit, str) and bool(rej_audit.strip())) or (isinstance(rej_audit, dict) and bool(rej_audit))
                if not has_rej_audit:
                    warn(
                        "G7-SEC",
                        "SECURITY_EDGE_REJECTION_AUDIT_MISSING",
                        "security.partnerTrust should specify 'rejectionAudit' explaining where Edge-rejected requests are recorded without creating a dependency cycle.",
                        "security.partnerTrust.rejectionAudit",
                    )
        if has_api_host:
            ha = security_cfg.get("humanAccess")
            if not isinstance(ha, dict) or not (ha.get("policy") or "").strip():
                warn("G7-SEC", "SECURITY_HUMAN_ACCESS_MISSING", "Model defines an API host; 'security.humanAccess' should specify a 'policy'.", "security.humanAccess")
        audit = security_cfg.get("audit")
        if not isinstance(audit, dict) or not (audit.get("policy") or "").strip():
            warn("G7-SEC", "SECURITY_AUDIT_MISSING", "'security.audit' should specify how security/audit events are separated and governed.", "security.audit")

    # --- G7-INFRA: Feasible Infrastructure Inventory ---
    if infra_cfg is not None:
        if not isinstance(infra_cfg, dict):
            err("G7-INFRA", "INFRA_TYPE", "'infrastructure' section must be a mapping.", "infrastructure")
        else:
            inv_items: dict[str, dict[str, Any]] = {}
            inv_status = ""
            allowed_topologies: set[str] = {"single-server", "multi-server"}
            allowed_pg_modes: set[str] = {"bundled", "external"}
            if inventory:
                inv_status = str(inventory.get("inventoryStatus") or "")
                for item in inventory.get("items") or []:
                    if isinstance(item, dict) and item.get("id"):
                        inv_items[item["id"]] = item
                if inventory.get("allowedTopologies"):
                    allowed_topologies = set(inventory["allowedTopologies"])
                if inventory.get("allowedPostgresModes"):
                    allowed_pg_modes = set(inventory["allowedPostgresModes"])

            topo = infra_cfg.get("topology")
            if not topo:
                if not infra_cfg.get("topologyQuestionId"):
                    warn("G7-INFRA", "INFRA_TOPOLOGY_MISSING", "infrastructure.topology is empty; specify a proposed topology or link 'topologyQuestionId' (e.g. Q-004).", "infrastructure.topology")
            elif topo not in allowed_topologies:
                err("G7-INFRA", "INFRA_INVALID_TOPOLOGY", f"Infrastructure topology '{topo}' is invalid. Allowed: {sorted(allowed_topologies)}.", "infrastructure.topology")

            pg_mode = infra_cfg.get("postgresMode")
            if not pg_mode:
                if not infra_cfg.get("postgresModeQuestionId"):
                    warn("G7-INFRA", "INFRA_POSTGRES_MODE_MISSING", "infrastructure.postgresMode is empty; specify a proposed mode or link 'postgresModeQuestionId' (e.g. Q-004).", "infrastructure.postgresMode")
            elif pg_mode not in allowed_pg_modes:
                err("G7-INFRA", "INFRA_INVALID_POSTGRES_MODE", f"Infrastructure postgresMode '{pg_mode}' is invalid. Allowed: {sorted(allowed_pg_modes)}.", "infrastructure.postgresMode")

            for comp in infra_cfg.get("components") or []:
                if not isinstance(comp, dict):
                    err("G7-INFRA", "INFRA_COMPONENT_TYPE", "Each item in infrastructure.components must be a mapping.", "infrastructure.components")
                    continue
                inv_id = comp.get("inventoryId", "")
                c_status = comp.get("status", "")
                q_id = str(comp.get("questionId") or "").strip()
                c_target = f"infrastructure.{inv_id or 'unnamed'}"

                if c_status not in VALID_INFRA_STATUSES:
                    err("G7-INFRA", "INFRA_INVALID_STATUS", f"Infrastructure component '{inv_id}' has invalid status '{c_status}'. Allowed: {sorted(VALID_INFRA_STATUSES)}.", c_target)
                    continue

                if inventory is not None:
                    if inv_id not in inv_items:
                        if c_status != "NeedsOperatorApproval":
                            err("G7-INFRA", "INFRA_UNKNOWN_ID", f"Infrastructure component '{inv_id}' is not in infrastructure-inventory.yaml; it cannot have status '{c_status}' (must be 'NeedsOperatorApproval' until added by DevOps).", c_target)
                        elif not q_id:
                            err("G7-INFRA", "INFRA_NEEDS_APPROVAL_NO_QUESTION", f"Infrastructure component '{inv_id}' with status 'NeedsOperatorApproval' must specify 'questionId' (e.g. Q-003).", c_target)
                        elif inv_status != "partial-awaiting-devops":
                            warn("G7-INFRA", "INFRA_OUTSIDE_INVENTORY", f"Infrastructure component '{inv_id}' is outside the approved-complete inventory and awaiting DevOps/operator approval ({q_id}).", c_target)
                    else:
                        approval_status = inv_items[inv_id].get("approvalStatus", "")
                        if approval_status == "disallowed":
                            err("G7-INFRA", "INFRA_DISALLOWED", f"Infrastructure component '{inv_id}' is explicitly disallowed by organization inventory.", c_target)
                        elif approval_status == "pending-devops-input":
                            if c_status == "Approved":
                                err("G7-INFRA", "INFRA_UNAPPROVED_CONFIRMED", f"Infrastructure component '{inv_id}' is 'pending-devops-input' in inventory and cannot be marked 'Approved'.", c_target)
                            elif c_status == "Proposed":
                                warn("G7-INFRA", "INFRA_PENDING_DEVOPS", f"Infrastructure component '{inv_id}' is 'pending-devops-input' in inventory; prefer status 'NeedsOperatorApproval'.", c_target)

    # --- G8: ADRs ---
    for adr in adrs_list:
        if not isinstance(adr, dict):
            continue
        adr_id = adr.get("id", "")
        if adr.get("status") not in VALID_ADR_STATUSES:
            err("G8", "ADR_STATUS", f"ADR '{adr_id}' has invalid status '{adr.get('status')}'.", adr_id)

    return issues


def confirmed_modules(model: dict[str, Any]) -> list[dict[str, Any]]:
    modules = [module for module in model.get("modules", []) if module.get("status") == "Confirmed"]
    return sorted(modules, key=lambda module: (module["layer"], module["name"]))


def slice_folders(slice_model: dict[str, Any], profile: dict[str, Any]) -> list[str]:
    kind = slice_model.get("type", "command")
    folders = profile["sliceTypes"][kind]["folders"]
    if slice_model.get("workerOnly"):
        return ["jobs" if folder == "delivery" else folder for folder in folders]
    return folders


def generate_scaffold(model: dict[str, Any], profile: dict[str, Any]) -> str:
    name = pascal_to_snake((model.get("meta") or {}).get("solution", "MyProject"))
    modules = confirmed_modules(model)
    hosts = model.get("hosts") or []
    django = profile["framework"] == "django"
    has_database = any(module.get("dataOwning") for module in modules)
    dependencies = ["Django", "djangorestframework"] if django else ["fastapi[standard]", "pydantic"]
    if has_database:
        dependencies += ["psycopg[binary]"] if django else ["SQLAlchemy", "alembic", "psycopg[binary]"]
    installs = " ".join(f'"{item}"' for item in dependencies)
    lines = [
        f"# Python scaffold for {name} (POSIX shell, Confirmed modules in layer order)",
        f"mkdir -p {name}",
        f"cd {name}",
        "python -m venv .venv",
        ". .venv/bin/activate",
        f"python -m pip install {installs}",
        "# Record compatible Python and dependency versions in pyproject.toml and lock dependencies.",
        "mkdir -p src/shared_kernel tests/architecture",
        "touch src/__init__.py src/shared_kernel/__init__.py",
    ]
    if django:
        lines.append("django-admin startproject config .")
        lines.append("# Configure Django REST Framework and register app configs in INSTALLED_APPS.")
    else:
        lines.extend(["mkdir -p app", "touch app/__init__.py app/main.py",
                      "# Define app = FastAPI() in app/main.py and register selected APIRouters."])
        if has_database:
            lines.append("alembic init migrations")

    for module in modules:
        package = pascal_to_snake(module["name"])
        path = f"src/{package}"
        lines.extend([f"# Layer {module['layer']}: {module['name']}", f"mkdir -p {path} tests/{package}"])
        if django:
            # The generated AppConfig uses the short name. The package lives under src.
            app_label = f"{package}_app" if package in {"admin", "auth", "contenttypes", "sessions", "messages", "staticfiles", "rest_framework"} else package
            lines.append(f"python manage.py startapp {app_label} {path}")
            lines.append(f"# Set AppConfig.name to 'src.{package}', label to '{app_label}', and register it in config/settings.py.")
            if not module.get("dataOwning"):
                lines.append("# Leave the app without ORM models or data migrations.")
        else:
            lines.append(f"touch {path}/__init__.py")
        lines.append(f"mkdir -p {path}/domain")
        if module.get("exposesContracts"):
            lines.append(f"mkdir -p {path}/contracts")
        if module.get("dataOwning") and not django:
            lines.append(f"mkdir -p {path}/infrastructure/persistence")
        if module.get("outboundIntegrations") or module.get("isEdge"):
            lines.append(f"mkdir -p {path}/infrastructure/clients {path}/infrastructure/options")
        for slice_model in module.get("slices") or []:
            if slice_model.get("status", "Confirmed") != "Confirmed":
                continue
            slice_path = f"{path}/slices/{pascal_to_snake(slice_model['name'])}"
            folders = slice_folders(slice_model, profile)
            paths = " ".join(f"{slice_path}/{folder}" for folder in folders)
            if paths:
                lines.append(f"mkdir -p {paths}")
            if "delivery" in folders:
                edge = module.get("isEdge")
                if django:
                    entry = "config/edge_urls.py" if edge else "config/urls.py"
                else:
                    entry = "app/edge.py" if edge else "app/main.py"
                lines.append(f"# Register this slice in {entry} only on the API host assigned to {module['name']}.")
            elif slice_model.get("workerOnly"):
                lines.append("# Register this slice only in its worker entry point.")
    for host in hosts:
        kind = host["kind"]
        direct = ", ".join(host.get("modules") or []) or "none"
        in_process = ", ".join(host.get("inProcessModules") or []) or "none"
        name = " ".join(str(host["name"]).split())
        lines.append(f"# Host {name} ({kind}): modules={direct}; in-process contracts={in_process}.")
        if kind == "edge":
            entry = "config/edge_urls.py" if django else "app/edge.py"
            lines.append(f"# Define the external-only edge routes in {entry} and wire the allowed in-process contracts.")
            if django:
                lines.append("# Use config/edge_settings.py with ROOT_URLCONF='config.edge_urls' in config/edge_asgi.py.")
        elif kind == "worker":
            lines.append("# Define a separate worker entry point and run outbox jobs outside the API process.")
    if has_database:
        if django:
            lines.extend(["# Create PostgreSQL schemas before dependent table operations and declare cross-app migration dependencies.",
                          "# After model and database configuration: python manage.py makemigrations",
                          "# Migration job: python manage.py migrate"])
        else:
            lines.extend(["# Configure Alembic metadata, PostgreSQL schemas, and revisions in dependency order.",
                          "# Migration job after revisions are authored: alembic upgrade head"])
    if django:
        lines.append("# Run the main API locally after URL composition: python manage.py runserver")
    else:
        lines.append("# Run the API after route composition: fastapi dev app/main.py")
    return "\n".join(lines)


def generate_mermaid(model: dict[str, Any]) -> str:
    modules = model.get("modules") or []
    deps = model.get("dependencies") or []
    fks = model.get("foreignKeys") or []

    lines: list[str] = ["```mermaid", "flowchart BT"]
    for m in sorted(modules, key=lambda x: (x.get("layer") or 999, x.get("name", ""))):
        name = m["name"]
        layer = m.get("layer")
        subdomain = m.get("subdomain")
        status = m.get("status", "")
        parts = [f"L{layer}" if layer is not None else "L?"]
        if subdomain:
            parts.append(str(subdomain))
        if status and status != "Confirmed":
            parts.append(str(status))
        lines.append(f'    {name}["{name} ({" · ".join(parts)})"]')

    for d in deps:
        consumer, producer = _dep_endpoints(d)
        kind = d.get("kind", "")
        delivery = d.get("delivery", "")
        pattern = d.get("pattern", "")
        member = d.get("member", "")
        verb = "subscribes" if kind == "event" else kind
        meta_tags = ", ".join(t for t in (delivery, pattern) if t)
        tag_str = f" [{meta_tags}]" if meta_tags else ""
        member_str = f": {member}" if member else ""
        lines.append(f"    {consumer} -->|{verb}{tag_str}{member_str}| {producer}")

    for fk in fks:
        label = f"FK RESTRICT: {fk.get('fromTable', '')}.{fk.get('fromColumn', '')}"
        lines.append(f"    {fk['fromModule']} -.->|{label}| {fk['toModule']}")

    lines.append("```")
    return "\n".join(lines)


def markdown_cell(value: Any) -> str:
    if isinstance(value, list):
        value = ", ".join(str(item) for item in value)
    if value is None or value == "":
        return "—"
    return " ".join(str(value).split()).replace("|", "&#124;")


def generate_states(model: dict[str, Any], *, detailed: bool = False) -> str:
    sms = model.get("stateMachines") or []
    title = "# Domain State Machines\n\n"
    if not sms:
        if detailed:
            return title + "The model does not define any state machines."
        return "<!-- No stateMachines defined in model. -->"

    blocks: list[str] = []
    for sm in sms:
        sm_name = sm.get("name", "UnnamedStateMachine")
        owner = sm.get("ownerModule", "")
        agg = sm.get("aggregate", "")
        initial = sm.get("initialState", "")
        terminals = sm.get("terminalStates") or []
        transitions = sm.get("transitions") or []

        if detailed:
            final_states = markdown_cell(terminals)
            lines = [
                f"### {sm_name}",
                "",
                f"Owner `{owner}`, Aggregate `{agg}`, Initial `{initial}`, Terminal {final_states}.",
            ]
        else:
            lines = [
                f"### {sm_name} ({owner}.{agg})",
                "",
                f"[Transitions and Guards Table](state-machines.md#{sm_name.lower()})",
            ]
        lines.extend(["", "```mermaid", "stateDiagram-v2", "    direction LR"])
        if initial:
            lines.append(f"    [*] --> {initial}")
        for tr in transitions:
            frm = tr.get("from", "")
            to = tr.get("to", "")
            trig = tr.get("trigger", "")
            label = re.sub(r"(?<=[a-z0-9])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])", " ", trig)
            lines.append(f"    {frm} --> {to}: {label}")
        for ts in terminals:
            lines.append(f"    {ts} --> [*]")
        lines.append("```")
        if detailed:
            lines.extend([
                "",
                "| From | Trigger | To | Slice | Guard | Emits | Error Code |",
                "| --- | --- | --- | --- | --- | --- | --- |",
            ])
            fields = ("from", "trigger", "to", "slice", "guards", "emits", "errorCode")
            for tr in transitions:
                lines.append("| " + " | ".join(markdown_cell(tr.get(key)) for key in fields) + " |")
            lines.extend(["", f"Sources: {markdown_cell(sm.get('sources'))}."])
        blocks.append("\n".join(lines))

    return (title if detailed else "") + "\n\n".join(blocks)


def _format_outbound_item(item: Any) -> str:
    if isinstance(item, dict):
        target = str(item.get("target") or item.get("name") or "—")
        proto = str(item.get("protocol") or "").strip()
        purpose = str(item.get("purpose") or "").strip()
        details = " · ".join(p for p in (proto, purpose) if p)
        return f"`{target}`" + (f" ({details})" if details else "")
    return f"`{item}`"


def generate_tree(model: dict[str, Any], profile: dict[str, Any]) -> str:
    meta = model.get("meta") or {}
    solution = meta.get("solution", "MySolution")
    out_files = resolve_output_files(profile)
    all_modules = model.get("modules") or []
    confirmed = confirmed_modules(model)
    hosts = model.get("hosts") or []
    sms = model.get("stateMachines") or []

    django = profile["framework"] == "django"
    total_slices = 0
    total_tables = 0
    host_kinds = {host["kind"] for host in hosts}
    lines = ["```text", pascal_to_snake(solution) + "/", "├── pyproject.toml"]
    if django:
        lines.extend(["├── manage.py", "├── config/", "│   ├── settings.py", "│   ├── urls.py"])
        if "edge" in host_kinds:
            lines.extend(["│   ├── asgi.py", "│   ├── edge_urls.py", "│   ├── edge_settings.py", "│   └── edge_asgi.py"])
        else:
            lines.append("│   └── asgi.py")
    else:
        lines.append("├── app/main.py")
        if "edge" in host_kinds:
            lines.append("├── app/edge.py")
        if any(module.get("dataOwning") for module in confirmed):
            lines.extend(["├── alembic.ini", "├── migrations/versions/"])
    if "worker" in host_kinds:
        lines.append("├── worker.py")
    lines.extend(["├── src/", "│   ├── __init__.py", "│   ├── shared_kernel/"])
    for index, module in enumerate(confirmed):
        package = pascal_to_snake(module["name"])
        total_tables += len(module.get("entities") or [])
        last = index == len(confirmed) - 1
        lines.append(f"│   {'└──' if last else '├──'} {package}/  # Layer {module['layer']}")
        prefix = "│       " if last else "│   │   "
        entries = ["__init__.py", "domain/"]
        if django:
            entries.append("apps.py")
        if module.get("exposesContracts"):
            entries.append("contracts/")
        if module.get("dataOwning"):
            if django:
                entries.extend(["models.py", "migrations/"])
            else:
                entries.extend(["infrastructure/persistence/models.py", "infrastructure/persistence/repositories.py"])
        if module.get("isEdge") or module.get("outboundIntegrations"):
            entries.extend(["infrastructure/clients/", "infrastructure/options/"])
        for sl in module.get("slices") or []:
            if sl.get("status", "Confirmed") != "Confirmed":
                continue
            total_slices += 1
            base = f"slices/{pascal_to_snake(sl['name'])}"
            entries.extend(f"{base}/{folder}/" for folder in slice_folders(sl, profile))
        for index, entry in enumerate(entries):
            lines.append(f"{prefix}{'└──' if index == len(entries)-1 else '├──'} {entry}")
    lines.append("├── tests/")
    tests = ["architecture/"] + [pascal_to_snake(module["name"]) + "/" for module in confirmed]
    for index, entry in enumerate(tests):
        lines.append(f"│   {'└──' if index == len(tests)-1 else '├──'} {entry}")

    lines.extend([
        "├── database/target-ddl/",
        "└── docs/architecture/",
        "    ├── README.md  # auto-rendered",
        f"    ├── {out_files['model']}  # SSOT",
        f"    ├── {out_files['contextMap']}",
        f"    ├── {out_files['moduleCatalog']}",
        f"    ├── {out_files['entityOwnership']}",
        f"    ├── {out_files['stateMachines']}",
        f"    ├── {out_files['deploymentInfrastructure']}",
        f"    ├── {out_files['openQuestions']}",
        f"    ├── {out_files['srcTree']}  # auto-rendered",
        f"    ├── {out_files['scaffoldCommands']}  # auto-rendered",
        f"    ├── {out_files['featuresDir']}/  # auto-rendered",
        f"    └── {out_files['decisionsDir']}/",
        "",
        f"# Summary: {len(all_modules)} modules ({len(confirmed)} confirmed) | {total_slices} slices | {total_tables} tables | {len(sms)} state machines | {len(hosts)} hosts",
        "```",
    ])
    return "\n".join(lines)


def _render_feature_module(model: dict[str, Any], module: dict[str, Any], profile: dict[str, Any]) -> str:
    out_files = resolve_output_files(profile)
    name = module["name"]
    fa_name = module.get("faName") or name
    status = module.get("status", "Confirmed")
    subdomain = module.get("subdomain") or "—"
    layer = module.get("layer", "—")
    purpose = (module.get("purpose") or "—").strip()
    data_owning = bool(module.get("dataOwning"))
    schema = module.get("schema") or ""
    dataless_just = (module.get("dataLessJustification") or "—").strip()
    exposes = bool(module.get("exposesContracts"))
    contracts = module.get("contracts") if isinstance(module.get("contracts"), dict) else {}
    facade = contracts.get("facade") or f"{name}Contracts"

    hosts_for_mod: list[str] = []
    for h in model.get("hosts") or []:
        if name in (h.get("modules") or []):
            hosts_for_mod.append(str(h.get("name")))
        elif name in (h.get("inProcessModules") or []):
            hosts_for_mod.append(f"{h.get('name')} (in-process)")

    deps = model.get("dependencies") or []
    consumers = sorted({
        _dep_endpoints(d)[0]
        for d in deps
        if _dep_endpoints(d)[1] == name
    })
    consumed_deps = [d for d in deps if _dep_endpoints(d)[0] == name]
    owned_sms = [sm for sm in (model.get("stateMachines") or []) if sm.get("ownerModule") == name]
    related_adrs = [
        adr for adr in (model.get("adrs") or [])
        if name in (adr.get("relatedModules") or [])
    ]
    outbound = module.get("outboundIntegrations") or []
    blocking_qs = module.get("blockingQuestions") or []

    lines: list[str] = [
        f"# Module Specification: {name} ({fa_name})",
        "",
        f"> **Auto-generated (Zero-Drift):** This file is generated directly from `{out_files['model']}` by `validate_model.py --render`. Do not edit manually.",
        "",
        "## 1. Module Summary",
        "",
        f"- **Status:** `{status}`",
        f"- **Subdomain:** `{subdomain}`",
        f"- **Topological Layer:** `{layer}`",
        f"- **Single-Sentence Responsibility (SRP):** {purpose}",
        (
            f"- **Data Ownership:** Yes (schema: `{schema}`)"
            if data_owning
            else f"- **Data Ownership:** No (Data-Less: {dataless_just})"
        ),
        (
            f"- **Exposes `contracts/`:** Yes (`{facade}`)"
            if exposes
            else "- **Exposes `contracts/`:** No (Consumer-only)"
        ),
        f"- **Host(s):** {', '.join(f'`{h}`' for h in hosts_for_mod) if hosts_for_mod else '—'}",
        f"- **Sources:** {markdown_cell(module.get('sources'))}",
        "",
        "## 2. Explicit Module Boundaries",
        "",
    ]

    boundaries = module.get("boundaries") if isinstance(module.get("boundaries"), dict) else {}
    for label, key in (
        ("Owns", "owns"),
        ("Excludes", "excludes"),
        ("Invariants", "invariants"),
        ("Allowed Callers", "allowedCallers"),
    ):
        items = boundaries.get(key) or []
        lines.append(f"- **{label}:**")
        if items:
            for item in items:
                lines.append(f"  - {item}")
        else:
            lines.append("  - —")

    lines.extend([
        "",
        "## 3. Allowed Slices",
        "",
        "| Slice Name | Type | Folders | Actor | Summary | Status | Traces |",
        "| :--- | :---: | :--- | :--- | :--- | :---: | :--- |",
    ])
    slices = module.get("slices") or []
    has_worker_only = False
    if slices:
        for sl in slices:
            stype = sl.get("type", "command")
            is_wo = bool(sl.get("workerOnly"))
            if is_wo:
                has_worker_only = True
            type_label = f"`{stype}` (Worker-only)" if is_wo else f"`{stype}`"
            folders = ", ".join(slice_folders(sl, profile))
            lines.append(
                f"| `{sl.get('name', '')}` | {type_label} | `{folders}` | {markdown_cell(sl.get('actor'))} | {markdown_cell(sl.get('summary'))} | `{sl.get('status', 'Confirmed')}` | {markdown_cell(sl.get('traces'))} |"
            )
    else:
        lines.append("| — | — | — | — | — | — | — |")
    if has_worker_only:
        lines.extend([
            "",
            "> **Security Note:** Slices labeled `Worker-only` must not be mapped as public HTTP endpoints on the `Api` host.",
        ])

    lines.extend([
        "",
        "## 4. Owned Entities and Tables",
        "",
    ])
    entities = module.get("entities") or []
    if entities:
        lines.extend([
            "| Domain Entity (Python) | Table (`schema.table`) | Kind | Description | Source |",
            "| :--- | :--- | :---: | :--- | :--- |",
        ])
        for ent in entities:
            tbl = f"{schema}.{ent.get('table', '')}" if schema else ent.get("table", "")
            lines.append(
                f"| `{ent.get('name', '')}` | `{tbl}` | `{ent.get('kind', 'Entity')}` | {markdown_cell(ent.get('description'))} | {markdown_cell(ent.get('sources'))} |"
            )
    else:
        lines.append("This module owns no tables (Data-Less).")

    lines.extend([
        "",
        f"## 5. State Machines ([{out_files['stateMachines']}](../{out_files['stateMachines']}))",
        "",
    ])
    if owned_sms:
        lines.extend([
            "| State Machine | Aggregate | Initial State | Terminal States | Transition Slices |",
            "| :--- | :--- | :---: | :--- | :--- |",
        ])
        for sm in owned_sms:
            sm_name = sm.get("name", "")
            tr_slices = sorted({str(t.get("slice")) for t in (sm.get("transitions") or []) if t.get("slice")})
            lines.append(
                f"| [{sm_name}](../{out_files['stateMachines']}#{sm_name.lower()}) | `{sm.get('aggregate', '')}` | `{sm.get('initialState', '')}` | {markdown_cell(sm.get('terminalStates'))} | {markdown_cell(tr_slices)} |"
            )
    else:
        lines.append("No state machines are defined in this module.")

    if outbound:
        lines.extend([
            "",
            "## 6. Outbound Integrations (`infrastructure/clients/` and `options/`)",
            "",
        ])
        for item in outbound:
            lines.append(f"- {_format_outbound_item(item)}")

    lines.extend([
        "",
        "## 7. Public Surface (`contracts/`)",
        "",
    ])
    if exposes:
        lines.extend([
            f"- **Facade:** `{facade}`",
            f"- **Commands:** {markdown_cell(contracts.get('commands'))}",
            f"- **Read Contracts (Queries):** {markdown_cell(contracts.get('queries'))}",
            f"- **Published Integration Events:** {markdown_cell(contracts.get('events'))}",
            f"- **Current Consumers:** {markdown_cell(consumers)}",
        ])
    else:
        lines.append("This module does not publish `contracts/` (Consumer-only).")

    lines.extend([
        "",
        "## 8. Allowed Dependencies of This Module (as `Consumer`)",
        "",
        "| Producer (Layer) | Kind | Delivery | Context Map Pattern | `contracts/` Member | Translation / ACL | Reason |",
        "| :--- | :---: | :---: | :---: | :--- | :--- | :--- |",
        "| `SharedKernel` | Technical | — | — | `Result`, `Error`, `IClock`, `CorrelationId` | — | Technical primitive |",
    ])
    modules_by_name = {m["name"]: m for m in (model.get("modules") or []) if isinstance(m, dict) and m.get("name")}
    for d in consumed_deps:
        _, prod = _dep_endpoints(d)
        prod_layer = (modules_by_name.get(prod) or {}).get("layer", "?")
        lines.append(
            f"| `{prod}` (L{prod_layer}) | `{d.get('kind', '')}` | `{d.get('delivery', '')}` | `{d.get('pattern', '—')}` | `{d.get('member', '—')}` | {markdown_cell(d.get('translation'))} | {markdown_cell(d.get('reason'))} |"
        )

    lines.extend([
        "",
        "## 9. Related ADRs and References",
        "",
    ])
    if related_adrs:
        for adr in related_adrs:
            adr_file = adr.get("file", "")
            title = adr.get("title", "")
            adr_id = adr.get("id", "")
            if adr_file:
                lines.append(f"- [`{adr_id}`](../{adr_file}): {title} (`{adr.get('status', '')}`)")
            else:
                lines.append(f"- `{adr_id}`: {title} (`{adr.get('status', '')}`)")
    else:
        lines.append("- —")
    lines.append(f"- Open Questions (`blockingQuestions`): {markdown_cell(blocking_qs)}")
    lines.append(
        f"- Macro Documents: [`{out_files['contextMap']}`](../{out_files['contextMap']}) · "
        f"[`{out_files['moduleCatalog']}`](../{out_files['moduleCatalog']}) · "
        f"[`{out_files['entityOwnership']}`](../{out_files['entityOwnership']}) · "
        f"[`{out_files['stateMachines']}`](../{out_files['stateMachines']}) · "
        f"[`{out_files['deploymentInfrastructure']}`](../{out_files['deploymentInfrastructure']})"
    )
    lines.append("")
    return "\n".join(lines)


def _render_readme(model: dict[str, Any], profile: dict[str, Any]) -> str:
    meta = model.get("meta") or {}
    solution = meta.get("solution", "MySolution")
    out_files = resolve_output_files(profile)
    modules = sorted(
        [m for m in (model.get("modules") or []) if isinstance(m, dict) and m.get("name")],
        key=lambda m: (m.get("layer") or 999, m.get("name", "")),
    )
    total_slices = sum(len(m.get("slices") or []) for m in modules)
    total_tables = sum(len(m.get("entities") or []) for m in modules)
    total_sms = len(model.get("stateMachines") or [])
    total_hosts = len(model.get("hosts") or [])
    adrs = model.get("adrs") or []

    lines: list[str] = [
        f"# Macro Architecture Documentation — {solution}",
        "",
        f"> **Auto-generated (Zero-Drift):** This index is generated directly from `{out_files['model']}` by `validate_model.py --render`.",
        "",
        f"- **Profile:** `{profile.get('id', '')}`",
        f"- **Design Mode:** `{meta.get('mode', 'macro-foundation')}`",
        f"- **Summary:** {len(modules)} modules · {total_slices} slices · {total_tables} tables · {total_sms} state machines · {total_hosts} hosts · {len(adrs)} ADRs",
        "",
        "## 1. Core Architecture Documents",
        "",
        "| File | Role |",
        "| :--- | :--- |",
        f"| [`{out_files['model']}`]({out_files['model']}) | Single machine-readable structural model (SSOT) |",
        f"| [`{out_files['contextMap']}`]({out_files['contextMap']}) | Context view (C4 L1/L2), security/trust boundaries, NFRs, and glossary |",
        f"| [`{out_files['moduleCatalog']}`]({out_files['moduleCatalog']}) | Module catalog, layers (architecture test reference), boundaries, and dependency map |",
        f"| [`{out_files['entityOwnership']}`]({out_files['entityOwnership']}) | Unique entity/table ownership, schema, migration order, and `RESTRICT` FKs |",
        f"| [`{out_files['stateMachines']}`]({out_files['stateMachines']}) | Diagrams and transition tables for all state machines + error and idempotency behavior |",
        f"| [`{out_files['deploymentInfrastructure']}`]({out_files['deploymentInfrastructure']}) | Infrastructure and deployment proposal from organization inventory for operator/DevOps approval |",
        f"| [`{out_files['openQuestions']}`]({out_files['openQuestions']}) | Register of open questions (`Q-XXX`) and explicit assumptions (`A-XXX`) |",
        "",
        "## 2. Auto-generated Documents (generated via `--render`)",
        "",
        "| File | Role |",
        "| :--- | :--- |",
        f"| [`{out_files['srcTree']}`]({out_files['srcTree']}) | Physical project and module directory tree (per approved model) |",
        f"| [`{out_files['scaffoldCommands']}`]({out_files['scaffoldCommands']}) | Python setup commands and steps in topological layer order |",
        f"| `{out_files['featuresDir']}/` | Auto-generated specifications for individual modules |",
        "",
        "### Module Specifications",
        "",
    ]
    for m in modules:
        mname = m["name"]
        lines.append(f"- [`{mname}`]({out_files['featuresDir']}/{mname}.md) — L{m.get('layer', '?')} · `{m.get('subdomain', '')}` · {m.get('purpose', '')}")

    if adrs:
        lines.extend(["", "## 3. Architecture Decision Records (ADRs)", ""])
        for adr in adrs:
            adr_file = adr.get("file", "")
            lines.append(f"- [`{adr.get('id', '')}`]({adr_file}) — {adr.get('title', '')} (`{adr.get('status', '')}`)")

    lines.append("")
    return "\n".join(lines)


def render_outputs(model: dict[str, Any], profile: dict[str, Any], out_dir: Path) -> list[Path]:
    """Deterministically render zero-drift Markdown files directly from the validated YAML model."""
    out_files = resolve_output_files(profile)
    out_dir.mkdir(parents=True, exist_ok=True)
    features_dir = out_dir / out_files["featuresDir"]
    features_dir.mkdir(parents=True, exist_ok=True)

    written: list[Path] = []

    src_tree_path = out_dir / out_files["srcTree"]
    src_tree_content = "\n".join([
        "# Physical Structure Directory Tree (Source Tree)",
        "",
        f"> **Auto-generated (Zero-Drift):** This file is generated directly from `{out_files['model']}` by `validate_model.py --render`. Do not edit manually.",
        "> Intentionally empty directories (such as `domain/` sub-folders) must contain a `.gitkeep` file.",
        "",
        generate_tree(model, profile),
        "",
    ])
    src_tree_path.write_text(src_tree_content, encoding="utf-8")
    written.append(src_tree_path)

    scaffold_path = out_dir / out_files["scaffoldCommands"]
    scaffold_content = "\n".join([
        "# Scaffold Commands",
        "",
        f"> **Auto-generated (Zero-Drift):** This file is generated directly from `{out_files['model']}` by `validate_model.py --render`. Do not edit manually.",
        "",
        "```bash",
        generate_scaffold(model, profile),
        "```",
        "",
    ])
    scaffold_path.write_text(scaffold_content, encoding="utf-8")
    written.append(scaffold_path)

    modules = sorted(
        [m for m in (model.get("modules") or []) if isinstance(m, dict) and m.get("name")],
        key=lambda m: (m.get("layer") or 999, m.get("name", "")),
    )
    for m in modules:
        fpath = features_dir / f"{m['name']}.md"
        fpath.write_text(_render_feature_module(model, m, profile), encoding="utf-8")
        written.append(fpath)

    readme_path = out_dir / "README.md"
    readme_path.write_text(_render_readme(model, profile), encoding="utf-8")
    written.append(readme_path)

    return written


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate an architecture.model.yaml file against its style profile and infrastructure inventory.")
    parser.add_argument("model", type=Path, help="Path to architecture.model.yaml")
    parser.add_argument("--profile", type=str, default=None, help="Override profile ID or path to profile.yaml")
    parser.add_argument("--inventory", type=str, default=None, help="Override path to infrastructure-inventory.yaml")
    parser.add_argument("--allow-draft", action="store_true", help="Allow Provisional modules/slices during work-in-progress validation")
    parser.add_argument("--render", type=Path, default=None, help="Render zero-drift src-tree.md, scaffold-commands.md, features/*.md, and README.md into this directory")
    parser.add_argument("--scaffold", action="store_true", help="Print Python scaffold commands for Confirmed items")
    parser.add_argument("--mermaid", action="store_true", help="Print Mermaid dependency diagram")
    parser.add_argument("--tree", action="store_true", help="Print generated src-tree for Confirmed modules")
    parser.add_argument("--states", action="store_true", help="Print Mermaid stateDiagram-v2 diagrams for all stateMachines")
    parser.add_argument("--state-machines", action="store_true", help="Print state-machine documentation with diagrams and transition tables")
    parser.add_argument("--strict", action="store_true", help="Treat warnings as errors")
    parser.add_argument("--json", dest="as_json", action="store_true", help="Output validation report as JSON")
    args = parser.parse_args()

    try:
        model = load_yaml(args.model)
        profile, profile_dir = resolve_profile(model, args.profile)
        inventory = resolve_inventory(profile, profile_dir, args.inventory)
    except Exception as exc:
        print(f"FATAL: {exc}", file=sys.stderr)
        return 2

    issues = validate(model, profile, inventory, allow_draft=args.allow_draft)
    errors = [i for i in issues if i.severity == "ERROR"]
    warnings = [i for i in issues if i.severity == "WARNING"]
    failed = bool(errors) or (args.strict and bool(warnings))

    any_gen = args.scaffold or args.mermaid or args.tree or args.states or args.state_machines

    if args.as_json:
        payload = {
            "model": str(args.model),
            "profile": profile.get("id"),
            "inventoryLoaded": inventory is not None,
            "inventoryStatus": inventory.get("inventoryStatus") if inventory else None,
            "valid": not failed,
            "errorCount": len(errors),
            "warningCount": len(warnings),
            "issues": [asdict(i) for i in issues],
        }
        print(json.dumps(payload, indent=2, ensure_ascii=False))
    elif not any_gen:
        print(f"Model:     {args.model}")
        print(f"Profile:   {profile.get('id')} ({profile.get('displayName', '')})")
        inv_status = inventory.get("inventoryStatus", "loaded") if inventory else "not-loaded"
        print(f"Inventory: {inv_status}")
        print(f"Result:    {'PASS' if not failed else 'FAIL'} ({len(errors)} errors, {len(warnings)} warnings)")
        if issues:
            print()
            for i in issues:
                loc = f" [{i.target}]" if i.target else ""
                print(f"  {i.severity:7s} {i.gate} {i.code}{loc}: {i.message}")

    if args.render is not None:
        if failed:
            print("ERROR: Refusing to --render because validation failed.", file=sys.stderr)
            return 1
        written = render_outputs(model, profile, args.render)
        if not args.as_json:
            print(f"\nRendered {len(written)} file(s) into {args.render}:")
            for path in written:
                print(f"  - {path}")

    if args.scaffold:
        print(generate_scaffold(model, profile))
    if args.mermaid:
        print(generate_mermaid(model))
    if args.tree:
        print(generate_tree(model, profile))
    if args.states:
        print(generate_states(model))
    if args.state_machines:
        print(generate_states(model, detailed=True))

    if failed:
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
