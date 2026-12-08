import re


def is_gibberish(text: str) -> bool:
    cleaned = text.strip()
    if len(cleaned) < 20:
        return True
    if re.search(r"(.)\1{5,}", cleaned):
        return True
    if not re.search(r"[a-zA-Z]{3,}", cleaned):
        return True
    return False


def evaluate_hygiene(
    *,
    is_completed: bool,
    domicile_verified: bool,
    attention_check_passed: bool,
    duration_seconds: int,
    reason_texts: list[str],
) -> tuple[bool, str | None, list[bool]]:
    """
    Evaluasi kebersihan data otomatis mengacu kriteria Gottfried (2024) & DOCS/01.
    """
    flags = [is_gibberish(t) for t in reason_texts]

    if not is_completed or len(reason_texts) < 8:
        return False, "EXCLUDED_INCOMPLETE", flags

    if not domicile_verified:
        return False, "EXCLUDED_OUT_OF_REGION", flags

    if not attention_check_passed:
        return False, "EXCLUDED_FAILED_AC", flags

    if duration_seconds < 60:
        return False, "EXCLUDED_SPEEDING", flags

    if sum(1 for f in flags if f) >= 3:
        return False, "EXCLUDED_GIBBERISH", flags

    normalized = {t.strip().lower() for t in reason_texts}
    if len(normalized) <= 4 and len(reason_texts) == 8:
        return False, "EXCLUDED_GIBBERISH", flags

    return True, None, flags
