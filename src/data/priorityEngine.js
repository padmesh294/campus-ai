export function calculatePriority({
  priority = "Medium",
  due = "",
}) {
  const normalizedPriority = priority.toLowerCase();

  if (normalizedPriority === "high") {
    return "High";
  }

  if (due.toLowerCase().includes("today")) {
    return "High";
  }

  if (due.toLowerCase().includes("tomorrow")) {
    return "High";
  }

  if (due.toLowerCase().includes("3 days")) {
    return "Medium";
  }

  if (normalizedPriority === "low") {
    return "Low";
  }

  return "Medium";
}

export function getPriorityDescription(priority) {
  if (priority === "High") {
    return "Needs your attention soon.";
  }

  if (priority === "Medium") {
    return "Should be handled in the near future.";
  }

  return "Can be handled when higher-priority work is complete.";
}