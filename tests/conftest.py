"""conftest.py — make scripts/ importable from any test file."""
import sys
from pathlib import Path

# Insert scripts/ at the front of sys.path so `import validate_pack` works
# without installing the package.
sys.path.insert(0, str(Path(__file__).parent.parent / "scripts"))
