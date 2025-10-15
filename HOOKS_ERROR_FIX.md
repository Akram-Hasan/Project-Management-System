# React Hooks Error Fix - "Rendered more hooks than during the previous render"

## Problem

**Error:**
```
Unhandled Runtime Error
Error: Rendered more hooks than during the previous render.

Source: pages/users/index.js (114:4) @ UsersPage
```

## Root Cause

This is a **violation of the Rules of Hooks** in React. The error occurred because:

1. **Hooks were called conditionally** - The component had an early return based on permissions BEFORE all hooks were called
2. **Inconsistent hook order** - On different renders, different numbers of hooks were being executed

### The Problem Structure:
```javascript
function UsersPage() {
  // ✅ These hooks always run
  const [state1, setState1] = useState();
  const query1 = useQuery(...);
  const mutation1 = useMutation(...);
  
  // ❌ EARLY RETURN - Stops hook execution
  if (!hasPermission) {
    return <AccessDenied />;
  }
  
  // ❌ These hooks only run if permission check passes
  const mutation2 = useMutation(...);  // Hook #4
  const mutation3 = useMutation(...);  // Hook #5
  
  return <Component />;
}
```

### What Happens:
- **First render (no permission):** 3 hooks run → Early return
- **Second render (has permission):** 5 hooks run → React Error!

React expects the **same number and order of hooks** on every render.

## React Rules of Hooks

According to React documentation:

### ✅ DO:
1. Call Hooks at the **top level** of your component
2. Call Hooks in the **same order** every time
3. Call all hooks **before any returns**

### ❌ DON'T:
1. Call Hooks inside conditions
2. Call Hooks inside loops
3. Call Hooks after conditional returns
4. Call Hooks in regular JavaScript functions

## Solution

Move **all hooks to the top** of the component, before any conditional returns:

```javascript
function UsersPage() {
  // ✅ ALL HOOKS AT THE TOP
  const router = useRouter();
  const { user, hasPermission } = useAuth();
  const queryClient = useQueryClient();
  
  // All useState hooks
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({...});
  const [showFilters, setShowFilters] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  
  // All useQuery hooks
  const { data, isLoading, error } = useQuery(
    ["users", filters, searchTerm],
    () => api.getUsers({ ...filters, search: searchTerm }),
    {
      keepPreviousData: true,
      staleTime: 30000,
      enabled: hasPermission(["admin"]), // Only fetch if admin ✅
    }
  );
  
  // All useMutation hooks
  const deleteUserMutation = useMutation(...);
  const createUserMutation = useMutation(...);
  const updateUserMutation = useMutation(...);
  
  // ✅ NOW safe to do conditional returns
  if (!hasPermission(["admin"])) {
    return <AccessDenied />;
  }
  
  // Regular component logic
  const handleSubmit = () => {...};
  
  return <Component />;
}
```

## Key Changes Made

### 1. **Moved All Hooks to Top**
All `useState`, `useQuery`, and `useMutation` hooks are now called **before** the permission check.

### 2. **Used `enabled` Option for useQuery**
Instead of conditionally calling the query, we use the `enabled` option:

```javascript
const { data, isLoading, error } = useQuery(
  ["users", filters, searchTerm],
  () => api.getUsers({ ...filters, search: searchTerm }),
  {
    enabled: hasPermission(["admin"]), // ✅ Only fetch if admin
  }
);
```

This ensures:
- The hook is always called (satisfies Rules of Hooks)
- The query only executes when the user is an admin
- No unnecessary API calls

### 3. **Removed Duplicate Mutations**
The duplicate `createUserMutation` and `updateUserMutation` declarations after the permission check were removed.

## Files Modified

**[`PMS-Frontend/pages/users/index.js`](/Users/admin/Desktop/Project-Management-System/PMS-Frontend/pages/users/index.js)**

Changes:
1. Moved `createUserMutation` and `updateUserMutation` to top (lines 60-93)
2. Added `enabled: hasPermission(["admin"])` to `useQuery` (line 46)
3. Removed duplicate mutation declarations after permission check

## How to Test

1. **Refresh the browser** (Ctrl+R or Cmd+R)
2. **Navigate to Users page** (`/users`)
3. **Expected Result:**
   - ✅ No hooks error
   - ✅ Page loads correctly
   - ✅ Users data is displayed
   - ✅ All functionality works

## Why This Approach Works

### Before (❌ Broken):
```
Render 1 (no permission):
  Hook 1: useRouter()
  Hook 2: useAuth()
  Hook 3: useQueryClient()
  Hook 4-8: useState() x5
  Hook 9: useQuery()
  Hook 10: useMutation() (delete)
  → EARLY RETURN
  [Hooks 11-12 not called]

Render 2 (has permission):
  Hook 1: useRouter()
  Hook 2: useAuth()
  Hook 3: useQueryClient()
  Hook 4-8: useState() x5
  Hook 9: useQuery()
  Hook 10: useMutation() (delete)
  → No early return
  Hook 11: useMutation() (create) ← NEW HOOK!
  Hook 12: useMutation() (update) ← NEW HOOK!

❌ ERROR: Hook count mismatch! (10 vs 12)
```

### After (✅ Fixed):
```
Every Render:
  Hook 1: useRouter()
  Hook 2: useAuth()
  Hook 3: useQueryClient()
  Hook 4-8: useState() x5
  Hook 9: useQuery()
  Hook 10: useMutation() (delete)
  Hook 11: useMutation() (create)
  Hook 12: useMutation() (update)
  → Conditional return happens AFTER all hooks

✅ SUCCESS: Same hooks every render!
```

## Best Practices

### 1. **Always Call Hooks First**
```javascript
// ✅ GOOD
function Component() {
  const [state, setState] = useState();
  const data = useQuery(...);
  
  if (condition) return null;
  
  return <div />;
}

// ❌ BAD
function Component() {
  if (condition) return null;
  
  const [state, setState] = useState(); // Hook after return!
  return <div />;
}
```

### 2. **Use `enabled` for Conditional Queries**
```javascript
// ✅ GOOD
const { data } = useQuery(
  "key",
  fetchFn,
  { enabled: condition }
);

// ❌ BAD
const data = condition ? useQuery(...) : null; // Conditional hook call!
```

### 3. **Handle Loading/Error States Properly**
```javascript
const { data, isLoading, error } = useQuery(
  "users",
  fetchUsers,
  { enabled: hasPermission(["admin"]) }
);

// All hooks are called
if (!hasPermission(["admin"])) {
  return <AccessDenied />;
}

if (isLoading) return <Loading />;
if (error) return <Error />;

return <UsersList data={data} />;
```

## Common Hooks Errors

### Error 1: Hooks in Conditions
```javascript
// ❌ WRONG
if (condition) {
  const [state, setState] = useState();
}

// ✅ CORRECT
const [state, setState] = useState();
if (condition) {
  // use state here
}
```

### Error 2: Hooks in Loops
```javascript
// ❌ WRONG
items.map(item => {
  const [state, setState] = useState();
});

// ✅ CORRECT
const Component = ({ item }) => {
  const [state, setState] = useState();
  return <div />;
};

items.map(item => <Component key={item.id} item={item} />);
```

### Error 3: Hooks After Returns
```javascript
// ❌ WRONG
function Component() {
  if (condition) return null;
  const [state, setState] = useState(); // Conditional!
}

// ✅ CORRECT
function Component() {
  const [state, setState] = useState(); // Always called
  if (condition) return null;
}
```

## Additional Resources

- [React Hooks Rules](https://react.dev/reference/rules/rules-of-hooks)
- [React Query Dependent Queries](https://tanstack.com/query/v4/docs/react/guides/dependent-queries)
- [ESLint Plugin: react-hooks](https://www.npmjs.com/package/eslint-plugin-react-hooks)

## Status

✅ **FIXED** - All hooks are now called consistently on every render!

---

**Fix Date:** 2025-10-15  
**Error:** "Rendered more hooks than during the previous render"  
**Cause:** Conditional hook execution after early return  
**Resolution:** Moved all hooks to top of component before any returns
