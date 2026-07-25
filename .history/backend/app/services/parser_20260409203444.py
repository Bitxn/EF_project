import os

def read_codebase(path: str):
    all_code = ""

    if os.path.isfile(path):
        with open(path, "r", errors="ignore") as f:
            return f.read()

    for root, _, files in os.walk(path):
        for file in files:
            try:
                file_path = os.path.join(root, file)
                with open(file_path, "r", errors="ignore") as f:
                    all_code += f"\n\n# FILE: {file_path}\n\n"
                    all_code += f.read()
            except:
                continue

    return all_code