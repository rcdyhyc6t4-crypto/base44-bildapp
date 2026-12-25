const KEY = "bildstudio:pending-prompt";

// W4: merkt sich, ob ein gebauter Prompt noch nicht gesendet wurde.
export const markPending = (on) => {
  try {
    if (on) sessionStorage.setItem(KEY, "1");
    else sessionStorage.removeItem(KEY);
  } catch {
    // storage can be blocked; the question is simply not asked
  }
};

export const isPending = () => {
  try {
    return sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
};