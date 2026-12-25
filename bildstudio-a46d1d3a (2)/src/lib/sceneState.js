const KEY = "bildstudio:scene2";

// Basisbild and model are deliberately not remembered.
export const loadSceneState = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
};

export const saveSceneState = (state) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // storage can be blocked; the selection simply is not remembered
  }
};