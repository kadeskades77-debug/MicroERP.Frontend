# Employee React Query Layer Plan

## Prerequisite: Correct Types/API Files

The `employee.types.ts` and `employeeApi.ts` on disk still contain the OLD incorrect types (with `firstName`, `lastName`, `phoneNumber`, `id: string`, etc.) that don't match the backend DTOs. The system-reminders show corrected versions with the actual backend DTO shapes. These files must be corrected first before the React Query hooks can be created.

### Files to correct (prerequisite):

**`src/features/employee/types/employee.types.ts`** — Rewrite with actual backend DTOs:
- `EmployeeDto` — `id: number`, `fullName`, `userName`, `email: string | null`, `phone`, `salary`, `departmentCode`, `departmentName`, `positionId: number | null`, `positionCode: string | null`, `positionName: string | null`, `isActive`
- `EmployeeListDto` — same fields as `EmployeeDto` (backend `EmployeeListDto` has same shape)
- `LookupDto` — `value: string`, `text: string`
- `CreateEmployeeDto` — `fullName`, `email?: string`, `phone`, `salary`, `departmentId: number`
- `CreateEmployeeResultDto` — `employeeId: number`, `userName`, `generatedPassword`
- `UpdateEmployeeDto` — `fullName?: string`, `email?: string`, `phone?: string`
- `UpdateEmployeeSalaryDto` — `salary: number`
- `TransferEmployeeDto` — `departmentId: number`
- `ChangeEmployeeStatusDto` — `status: EmployeeStatus`
- `EmployeeStatus` — use `const` object + type (NOT enum, because `erasableSyntaxOnly: true`)
- Response type aliases: `EmployeeListResponse`, `EmployeeDetailsResponse`, `EmployeeLookupResponse`

**`src/features/employee/api/employeeApi.ts`** — Fix parameter types (`number` instead of `string`) and response types to match actual backend return types. The backend returns `Result` (no data) for PATCH/PUT/DELETE operations, not `Result<EmployeeDto>`.

## React Query Layer

### 1. Query Keys — `src/features/employee/hooks/query-keys.ts`

```typescript
export const employeeKeys = {
  all: ['employees'] as const,
  lists: () => [...employeeKeys.all, 'list'] as const,
  list: (filters?: Record<string, unknown>) => [...employeeKeys.lists(), filters] as const,
  details: () => [...employeeKeys.all, 'detail'] as const,
  detail: (id: number) => [...employeeKeys.details(), id] as const,
  lookup: () => [...employeeKeys.all, 'lookup'] as const,
} as const;
```

Key structure supports future filter/pagination additions without breaking cache invalidation.

### 2. Query Hooks

| Hook | API Function | Query Key | Notes |
|------|-------------|-----------|-------|
| `useEmployees` | `getEmployees()` | `employeeKeys.lists()` | List query, no filters yet |
| `useEmployee(id)` | `getEmployeeById(id)` | `employeeKeys.detail(id)` | Detail query, enabled only when id > 0 |
| `useEmployeeLookup` | `getEmployeeLookup()` | `employeeKeys.lookup()` | Lookup list, often used in dropdowns |

### 3. Mutation Hooks

| Hook | API Function | Invalidation |
|------|-------------|-------------|
| `useCreateEmployee` | `createEmployee(dto)` | `employeeKeys.lists()` |
| `useUpdateEmployee` | `updateEmployee(id, dto)` | `employeeKeys.detail(id)` + `employeeKeys.lists()` |
| `useDeleteEmployee` | `deleteEmployee(id)` | `employeeKeys.lists()` |
| `useRestoreEmployee` | `restoreEmployee(id)` | `employeeKeys.detail(id)` + `employeeKeys.lists()` |
| `useActivateEmployee` | `activateEmployee(id)` | `employeeKeys.detail(id)` + `employeeKeys.lists()` |
| `useDeactivateEmployee` | `deactivateEmployee(id)` | `employeeKeys.detail(id)` + `employeeKeys.lists()` |
| `useUpdateEmployeeStatus` | `updateEmployeeStatus(id, dto)` | `employeeKeys.detail(id)` + `employeeKeys.lists()` |
| `useTransferEmployee` | `transferEmployee(id, dto)` | `employeeKeys.detail(id)` + `employeeKeys.lists()` |
| `useUpdateEmployeeSalary` | `updateEmployeeSalary(id, dto)` | `employeeKeys.detail(id)` + `employeeKeys.lists()` |
| `useUpdateEmployeeWorkSchedule` | `updateEmployeeWorkSchedule(id, scheduleId)` | `employeeKeys.detail(id)` + `employeeKeys.lists()` |
| `useUpdateDepartmentEmployeesWorkSchedule` | `updateDepartmentEmployeesWorkSchedule(deptId, scheduleId)` | `employeeKeys.lists()` (affects multiple employees) |

### 4. Barrel Export — `src/features/employee/hooks/index.ts`

Re-exports all hooks for clean imports.

### 5. Conventions

- All hooks use `import type` for type-only imports (`verbatimModuleSyntax: true`)
- No enums — use `const` objects + type aliases (`erasableSyntaxOnly: true`)
- No unused imports/locals (`noUnusedLocals: true`)
- Each mutation hook exposes `mutate`/`mutateAsync`, `isPending`, `isError`, `error`, `data`, `reset`
- Each query hook exposes `data`, `isLoading`, `isError`, `error`, `refetch`
- No UI notifications — expose state only
- No unwrapping of `ApiResult` — keep API contract intact

### 6. Files Created

1. `src/features/employee/hooks/query-keys.ts`
2. `src/features/employee/hooks/useEmployees.ts`
3. `src/features/employee/hooks/useEmployee.ts`
4. `src/features/employee/hooks/useEmployeeLookup.ts`
5. `src/features/employee/hooks/useCreateEmployee.ts`
6. `src/features/employee/hooks/useUpdateEmployee.ts`
7. `src/features/employee/hooks/useDeleteEmployee.ts`
8. `src/features/employee/hooks/useRestoreEmployee.ts`
9. `src/features/employee/hooks/useActivateEmployee.ts`
10. `src/features/employee/hooks/useDeactivateEmployee.ts`
11. `src/features/employee/hooks/useUpdateEmployeeStatus.ts`
12. `src/features/employee/hooks/useTransferEmployee.ts`
13. `src/features/employee/hooks/useUpdateEmployeeSalary.ts`
14. `src/features/employee/hooks/useUpdateEmployeeWorkSchedule.ts`
15. `src/features/employee/hooks/useUpdateDepartmentEmployeesWorkSchedule.ts`
16. `src/features/employee/hooks/index.ts`

### 7. Files Modified

1. `src/features/employee/types/employee.types.ts` (corrected to match backend DTOs)
2. `src/features/employee/api/employeeApi.ts` (parameter types and response types corrected)

### 8. Verification

```bash
npx tsc -b --noEmit
npm run build
```

Both must pass with zero errors.
