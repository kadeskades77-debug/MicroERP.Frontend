export const evaluationTemplateKeys = {
  all: ["evaluationTemplate"] as const,
  lists: () => [...evaluationTemplateKeys.all, "list"] as const,
  list: () => [...evaluationTemplateKeys.lists()] as const,
  details: () => [...evaluationTemplateKeys.all, "detail"] as const,
  detail: (id: number) =>
    [...evaluationTemplateKeys.details(), id] as const,
} as const;
