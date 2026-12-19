#!/usr/bin/env python3
"""Unit tests for scripts/validate_model.py (v3 macro-foundation rules & --render)."""

from __future__ import annotations

import copy
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parent
sys.path.insert(0, str(SCRIPT_DIR))

import validate_model as vm  # noqa: E402


def load_base() -> tuple[dict, dict, dict]:
    model_path = REPO_ROOT / "templates" / "architecture.model.yaml"
    model = vm.load_yaml(model_path)
    profile, profile_dir = vm.resolve_profile(model, None)
    inventory = vm.resolve_inventory(profile, profile_dir, None)
    assert inventory is not None
    return model, profile, inventory


def codes(issues: list[vm.Issue], severity: str | None = None) -> set[str]:
    return {i.code for i in issues if severity is None or i.severity == severity}


class ValidateModelV3Tests(unittest.TestCase):
    def test_python_profiles_render_distinct_scaffolds(self) -> None:
        model, _, _ = load_base()
        model["meta"].pop("profile", None)
        fastapi, _ = vm.resolve_profile(model, None)
        self.assertEqual(fastapi["id"], "python-fastapi-modular-vsa")
        self.assertIn("alembic init migrations", vm.generate_scaffold(model, fastapi))
        self.assertIn("app/main.py", vm.generate_tree(model, fastapi))

        model["meta"]["profile"] = "python-django-modular-vsa"
        django, _ = vm.resolve_profile(model, None)
        self.assertEqual(django["id"], "python-django-modular-vsa")
        self.assertIn("django-admin startproject config .", vm.generate_scaffold(model, django))
        self.assertIn("manage.py", vm.generate_tree(model, django))
        self.assertIn("apps.py", vm.generate_tree(model, django))
        for profile in (fastapi, django):
            with self.subTest(profile=profile["id"]), tempfile.TemporaryDirectory() as tmp:
                active, profile_dir = vm.resolve_profile(model, profile["id"])
                inventory = vm.resolve_inventory(active, profile_dir, None)
                self.assertEqual(vm.validate(model, active, inventory), [])
                output = Path(tmp)
                vm.render_outputs(model, active, output)
                tree = (output / "src-tree.md").read_text(encoding="utf-8")
                scaffold = (output / "scaffold-commands.md").read_text(encoding="utf-8")
                readme = (output / "README.md").read_text(encoding="utf-8")
                self.assertIn(profile["id"], readme)
                for artifact in (tree, scaffold):
                    self.assertIn("dispatch_order_outbox/jobs", artifact)
                    self.assertNotIn("dispatch_order_outbox/delivery", artifact)
                    self.assertIn("submit_partner_order/workflow", artifact)
                    self.assertNotIn("submit_partner_order/delivery", artifact)
                if profile["framework"] == "django":
                    self.assertIn("config/edge_urls.py", scaffold)
                    self.assertIn("python manage.py migrate", scaffold)
                    self.assertNotIn("alembic", scaffold)
                else:
                    self.assertIn("app/edge.py", scaffold)
                    self.assertIn("alembic upgrade head", scaffold)
                    self.assertNotIn("manage.py", scaffold)

    def test_legacy_profile_requires_migration(self) -> None:
        with self.assertRaisesRegex(ValueError, "Migrate"):
            vm.resolve_profile({"meta": {"profile": "dotnet-modular-vsa"}}, None)

    def test_template_model_passes_strict(self) -> None:
        model, profile, inventory = load_base()
        issues = vm.validate(model, profile, inventory)
        self.assertEqual(issues, [], f"Expected zero issues on template, got: {issues}")

    def test_planned_dependencies_forbidden(self) -> None:
        model, profile, inventory = load_base()
        model["plannedDependencies"] = [{"consumer": "Orders", "producer": "Catalog"}]
        issues = vm.validate(model, profile, inventory)
        self.assertIn("NO_INCREMENTAL_PLANNING", codes(issues, "ERROR"))

    def test_candidate_and_provisional_module_rules(self) -> None:
        model, profile, inventory = load_base()
        model["modules"][0]["status"] = "Candidate"
        self.assertIn("NO_INCREMENTAL_PLANNING", codes(vm.validate(model, profile, inventory), "ERROR"))

        model["modules"][0]["status"] = "Provisional"
        self.assertIn("MACRO_FOUNDATION_INCOMPLETE", codes(vm.validate(model, profile, inventory), "ERROR"))
        self.assertNotIn(
            "MACRO_FOUNDATION_INCOMPLETE",
            codes(vm.validate(model, profile, inventory, allow_draft=True), "ERROR"),
        )

    def test_edge_slice_semantics(self) -> None:
        model, profile, inventory = load_base()
        # isEdge module must NOT declare type: edge slice
        for m in model["modules"]:
            if m.get("isEdge"):
                m["slices"][0]["type"] = "edge"
        self.assertIn("EDGE_SLICE_ON_EDGE_MODULE", codes(vm.validate(model, profile, inventory), "ERROR"))

        # Domain module with type: edge and exposesContracts: false must fail
        model2, profile, inventory = load_base()
        orders = next(m for m in model2["modules"] if m["name"] == "Orders")
        orders["exposesContracts"] = False
        self.assertIn("EDGE_SLICE_NO_CONTRACTS", codes(vm.validate(model2, profile, inventory), "ERROR"))

    def test_inprocess_modules_on_edge_host(self) -> None:
        model, profile, inventory = load_base()
        edge_host = next(h for h in model["hosts"] if h["kind"] == "edge")

        # Unknown module in inProcessModules
        bad = copy.deepcopy(model)
        next(h for h in bad["hosts"] if h["kind"] == "edge")["inProcessModules"].append("NonExistentModule")
        self.assertIn("HOST_UNKNOWN_INPROCESS_MODULE", codes(vm.validate(bad, profile, inventory), "ERROR"))

        # Missing sync dependency producer in inProcessModules -> warning
        missing = copy.deepcopy(model)
        next(h for h in missing["hosts"] if h["kind"] == "edge")["inProcessModules"] = ["Catalog"]
        self.assertIn("EDGE_HOST_MISSING_INPROCESS_DEP", codes(vm.validate(missing, profile, inventory), "WARNING"))

        # Base template has all sync deps in inProcessModules -> no NON_EDGE_ON_EDGE_HOST
        self.assertNotIn("NON_EDGE_ON_EDGE_HOST", codes(vm.validate(model, profile, inventory)))
        self.assertIn("Orders", edge_host["inProcessModules"])

    def test_outbound_integrations_rendered_in_tree(self) -> None:
        model, profile, _ = load_base()
        orders = next(m for m in model["modules"] if m["name"] == "Orders")
        orders["outboundIntegrations"] = [{"target": "ShippingCarrier", "protocol": "HTTPS", "purpose": "Dispatch notification"}]
        tree = vm.generate_tree(model, profile)
        self.assertIn("infrastructure/", tree)
        self.assertIn("persistence/", tree)
        self.assertIn("clients/", tree)
        self.assertIn("options/", tree)
        # Ensure module-catalog.md and entity-ownership.md appear and deprecated files do not
        self.assertIn("module-catalog.md", tree)
        self.assertIn("entity-ownership.md", tree)
        for obsolete in ("screaming-architecture.md", "entity-coverage.md", "database-isolation.md", "state-diagrams.md", "module-dependencies.md"):
            self.assertNotIn(obsolete, tree)

    def test_security_gate_g7_sec(self) -> None:
        model, profile, inventory = load_base()
        del model["security"]
        self.assertIn("SECURITY_PARTNER_TRUST_MISSING", codes(vm.validate(model, profile, inventory), "ERROR"))

        model2, profile, inventory = load_base()
        model2["security"]["partnerTrust"]["owner"] = "UnknownOwner"
        self.assertIn("SECURITY_INVALID_OWNER", codes(vm.validate(model2, profile, inventory), "ERROR"))

    def test_inventory_three_items_and_needs_approval(self) -> None:
        model, profile, inventory = load_base()
        inv_ids = {item["id"] for item in inventory["items"]}
        self.assertEqual(
            inv_ids,
            {
                "python",
                "postgresql",
                "sql-server",
                "clickhouse",
                "power-bi",
                "redis",
                "rabbitmq",
                "silo",
                "keycloak",
                "nextjs-typescript",
            },
        )
        self.assertEqual(inventory["inventoryStatus"], "approved-complete")

        # Approved clickhouse and redis pass
        m_ch = copy.deepcopy(model)
        m_ch["infrastructure"]["components"].extend([
            {
                "inventoryId": "clickhouse",
                "role": "Log and event analytics",
                "status": "Approved",
            },
            {
                "inventoryId": "redis",
                "role": "Distributed cache",
                "status": "Approved",
            },
        ])
        self.assertEqual(vm.validate(m_ch, profile, inventory), [])

        # Unknown item with Approved -> ERROR
        m_bad = copy.deepcopy(model)
        m_bad["infrastructure"]["components"].append({
            "inventoryId": "opensearch",
            "role": "Full-text search and logs",
            "status": "Approved",
        })
        self.assertIn("INFRA_UNKNOWN_ID", codes(vm.validate(m_bad, profile, inventory), "ERROR"))

        # Unknown item with NeedsOperatorApproval and NO questionId -> ERROR
        m_no_q = copy.deepcopy(model)
        m_no_q["infrastructure"]["components"].append({
            "inventoryId": "opensearch",
            "role": "Full-text search and logs",
            "status": "NeedsOperatorApproval",
        })
        self.assertIn("INFRA_NEEDS_APPROVAL_NO_QUESTION", codes(vm.validate(m_no_q, profile, inventory), "ERROR"))

        # Unknown item with NeedsOperatorApproval AND questionId under approved-complete -> 0 errors, INFRA_OUTSIDE_INVENTORY warning
        m_ok = copy.deepcopy(model)
        m_ok["infrastructure"]["components"].append({
            "inventoryId": "opensearch",
            "role": "Full-text search and logs",
            "status": "NeedsOperatorApproval",
            "questionId": "Q-005",
        })
        issues_complete = vm.validate(m_ok, profile, inventory)
        self.assertEqual([i for i in issues_complete if i.severity == "ERROR"], [])
        self.assertIn("INFRA_OUTSIDE_INVENTORY", codes(issues_complete, "WARNING"))

        # Under partial-awaiting-devops -> 0 errors & 0 warnings
        inv_partial = copy.deepcopy(inventory)
        inv_partial["inventoryStatus"] = "partial-awaiting-devops"
        self.assertEqual(vm.validate(m_ok, profile, inv_partial), [])

    def test_cycle_layer_fk_and_state_machine_integrity(self) -> None:
        model, profile, inventory = load_base()
        # Cross-schema CASCADE forbidden
        m_fk = copy.deepcopy(model)
        m_fk["foreignKeys"][0]["onDelete"] = "CASCADE"
        self.assertIn("FK_ON_DELETE", codes(vm.validate(m_fk, profile, inventory), "ERROR"))

        # Cycle detection
        m_cyc = copy.deepcopy(model)
        m_cyc["modules"][0]["exposesContracts"] = True
        m_cyc["dependencies"].append({
            "consumer": "Catalog",
            "producer": "Orders",
            "kind": "query",
            "delivery": "sync",
            "pattern": "OHS-PL",
            "sources": ["Brief#2"],
        })
        self.assertIn("DEPENDENCY_CYCLE", codes(vm.validate(m_cyc, profile, inventory), "ERROR"))

        # Unreachable state in state machine
        m_sm = copy.deepcopy(model)
        m_sm["stateMachines"][0]["states"].append("Orphaned")
        self.assertIn("SM_UNREACHABLE_STATE", codes(vm.validate(m_sm, profile, inventory), "ERROR"))

        # Terminal state outgoing transition
        m_term = copy.deepcopy(model)
        m_term["stateMachines"][0]["transitions"].append({
            "from": "Shipped",
            "trigger": "Reopen",
            "to": "Processing",
            "slice": "StartOrderProcessing",
        })
        self.assertIn("SM_TERMINAL_HAS_OUTGOING", codes(vm.validate(m_term, profile, inventory), "ERROR"))

    def test_render_outputs_zero_drift(self) -> None:
        model, profile, _ = load_base()
        with tempfile.TemporaryDirectory() as tmp:
            out_dir = Path(tmp)
            written = vm.render_outputs(model, profile, out_dir)
            names = {p.relative_to(out_dir).as_posix() for p in written}
            self.assertEqual(
                names,
                {
                    "README.md",
                    "src-tree.md",
                    "scaffold-commands.md",
                    "features/Catalog.md",
                    "features/Orders.md",
                    "features/PartnerGateway.md",
                },
            )
            orders_md = (out_dir / "features" / "Orders.md").read_text(encoding="utf-8")
            self.assertIn("SubmitPartnerOrder", orders_md)
            self.assertIn("submit_partner_order/workflow", (out_dir / "scaffold-commands.md").read_text(encoding="utf-8"))
            self.assertIn("OrderLifecycle", orders_md)
            self.assertIn("Auto-generated", orders_md)
            readme = (out_dir / "README.md").read_text(encoding="utf-8")
            self.assertIn("module-catalog.md", readme)
            self.assertIn("entity-ownership.md", readme)

    def test_worker_only_slice_validation_and_render(self) -> None:
        model, profile, inventory = load_base()
        # Base template includes DispatchOrderOutbox (workerOnly: true) on Orders (in Worker host)
        with tempfile.TemporaryDirectory() as tmp:
            out_dir = Path(tmp)
            vm.render_outputs(model, profile, out_dir)
            orders_md = (out_dir / "features" / "Orders.md").read_text(encoding="utf-8")
            self.assertIn("DispatchOrderOutbox", orders_md)
            self.assertIn("Worker-only", orders_md)

        # Module NOT in a worker host -> ERROR
        m_no_worker = copy.deepcopy(model)
        catalog = next(m for m in m_no_worker["modules"] if m["name"] == "Catalog")
        catalog["slices"][0]["workerOnly"] = True
        self.assertIn("WORKER_SLICE_MODULE_NOT_IN_WORKER", codes(vm.validate(m_no_worker, profile, inventory), "ERROR"))

        # Read slice with workerOnly: true -> ERROR
        m_read = copy.deepcopy(model)
        catalog_r = next(m for m in m_read["modules"] if m["name"] == "Catalog")
        catalog_r["slices"][1]["workerOnly"] = True
        self.assertIn("WORKER_ONLY_READ_SLICE", codes(vm.validate(m_read, profile, inventory), "ERROR"))

        # Edge slice with workerOnly: true -> ERROR
        m_edge = copy.deepcopy(model)
        orders_e = next(m for m in m_edge["modules"] if m["name"] == "Orders")
        partner_slice = next(s for s in orders_e["slices"] if s["name"] == "SubmitPartnerOrder")
        partner_slice["workerOnly"] = True
        self.assertIn("WORKER_ONLY_EDGE_SLICE", codes(vm.validate(m_edge, profile, inventory), "ERROR"))

    def test_edge_rejection_audit_warning(self) -> None:
        model, profile, inventory = load_base()
        del model["security"]["partnerTrust"]["rejectionAudit"]
        self.assertIn(
            "SECURITY_EDGE_REJECTION_AUDIT_MISSING",
            codes(vm.validate(model, profile, inventory), "WARNING"),
        )


if __name__ == "__main__":
    unittest.main()
