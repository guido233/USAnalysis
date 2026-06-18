from pathlib import Path


def test_dockerfile_installs_runtime_dependencies_only() -> None:
    dockerfile = Path("Dockerfile").read_text(encoding="utf-8")

    assert ".[dev]" not in dockerfile
    assert 'pip install --no-cache-dir "."' in dockerfile
