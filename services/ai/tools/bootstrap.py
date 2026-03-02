"""Centralized tool registration bootstrap."""

import importlib
import sys
from typing import Iterable

import structlog

logger = structlog.get_logger()

_DOMAIN_MODULES: tuple[str, ...] = (
    "agents.triage",
    "agents.booking",
    "tools.icd11",
    "tools.drug_interactions",
    "tools.slot_checker",
    "tools.gst_calculator",
)


def bootstrap_domain_tools(modules: Iterable[str] = _DOMAIN_MODULES) -> None:
    """Import domain modules that register tools via decorators."""
    loaded = []
    for module_name in modules:
        if module_name in sys.modules:
            importlib.reload(sys.modules[module_name])
        else:
            importlib.import_module(module_name)
        loaded.append(module_name)

    logger.info("domain_tools_bootstrapped", modules=loaded)
