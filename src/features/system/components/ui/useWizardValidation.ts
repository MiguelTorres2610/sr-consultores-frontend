import { useState, useCallback } from "react";

type ValidationErrors = Record<string, string>;

export function useWizardValidation() {
  const [errors, setErrors] = useState<ValidationErrors>({});

  const validate = useCallback((values: Record<string, any>, rules: Record<string, { required?: boolean; label?: string; pattern?: RegExp; patternMsg?: string }>): boolean => {
    const newErrors: ValidationErrors = {};

    for (const [field, rule] of Object.entries(rules)) {
      const value = values[field];
      const isEmpty = value === undefined || value === null || value === "" || (typeof value === "string" && value.trim() === "");

      if (rule.required && isEmpty) {
        newErrors[field] = `${rule.label || field} es requerido`;
      } else if (!isEmpty && rule.pattern && !rule.pattern.test(String(value))) {
        newErrors[field] = rule.patternMsg || `Formato inválido`;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, []);

  const clearErrors = useCallback(() => setErrors({}), []);

  const getFieldError = useCallback((field: string) => errors[field] || "", [errors]);

  const fieldCls = useCallback((field: string, base?: string) => {
    const baseCls = base || "w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 transition-colors";
    if (errors[field]) {
      return `${baseCls} border-red-300 focus:ring-red-500/30 focus:border-red-400 bg-red-50/50`;
    }
    return `${baseCls} border-slate-200 focus:ring-sky-500/30 focus:border-sky-400`;
  }, [errors]);

  return { errors, validate, clearErrors, getFieldError, fieldCls };
}
