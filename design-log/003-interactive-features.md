# Design Log 003: Interactive Board Features

## Background
The current Thursday app displays tasks in a static table. To match Monday.com functionality, we need:
- Forms to create/edit workspaces, projects, and tasks
- Inline editing capabilities
- Drag-and-drop task reordering
- Filtering and sorting

## Problem
How do we add interactive features while maintaining the clean UI and ensuring good UX?

## Questions and Answers

**Q: What UI library should we use for modals/dialogs?**
A: We should use headless UI components (Radix UI or similar) to maintain control over styling while getting accessibility for free.

**Q: Should we implement drag-and-drop from scratch or use a library?**
A: Use `@dnd-kit/core` - it's modern, has good TypeScript support, and works well with React 18.

**Q: How should we handle form state?**
A: Use React Hook Form for performance and easy validation. Combine with Zod for type-safe validation.

**Q: Should inline editing update immediately or require confirmation?**
A: Update on blur/Enter for quick edits (optimistic updates with React Query mutations).

**Q: How do we handle filtering - client-side or server-side?**
A: Start with client-side filtering for simplicity. If datasets grow large, we can add server-side filtering later.

## Design

### Component Architecture
```mermaid
graph TD
    App[App.tsx] --> Sidebar[Sidebar]
    App --> Board[TaskBoard]
    Board --> Toolbar[BoardToolbar - filters/sort]
    Board --> Grid[TaskGrid - drag-drop]
    Grid --> Row[TaskRow - inline edit]
    Sidebar --> CreateForms[Create Workspace/Project dialogs]
```

### Key Features

#### 1. Create/Edit Forms
- **CreateWorkspaceDialog**: Modal with name & color picker
- **CreateProjectDialog**: Modal with workspace selection, name, description
- **CreateTaskDialog**: Full form with all task fields
- Use shadcn/ui dialog components for consistency

#### 2. Inline Editing
- Click task name/status/priority to edit in place
- Uses `contentEditable` or controlled inputs
- Debounced PATCH requests to backend

#### 3. Drag and Drop
- Drag tasks to reorder within a project
- Visual feedback during drag
- Update `order` field (we'll need to add this to schema)

#### 4. Filtering & Sorting
- Filter by: status, priority, due date
- Sort by: name, created date, priority, due date
- UI: Dropdown menus in toolbar

## Implementation Plan

### Phase 3.1: Forms & Creation
1. Install dependencies: `react-hook-form`, `@radix-ui/react-dialog`, `lucide-react`
2. Create reusable Dialog component
3. Build CreateWorkspaceDialog
4. Build CreateProjectDialog  
5. Build CreateTaskDialog
6. Add "+" buttons to trigger dialogs

### Phase 3.2: Inline Editing
1. Make task name editable
2. Add status/priority dropdowns
3. Implement optimistic updates with React Query

### Phase 3.3: Drag and Drop
1. Install `@dnd-kit/core` and `@dnd-kit/sortable`
2. Wrap TaskGrid with DndContext
3. Make rows draggable
4. Update backend with new order

### Phase 3.4: Filtering & Sorting
1. Add toolbar with filter/sort controls
2. Implement client-side filter logic
3. Add sort functionality
4. Persist filter state in URL params

## Examples

### Create Task Dialog
```tsx
<Dialog>
  <DialogTrigger>+ New Task</DialogTrigger>
  <DialogContent>
    <form onSubmit={handleSubmit}>
      <input name="name" />
      <select name="status" />
      <select name="priority" />
      <DatePicker name="dueDate" />
    </form>
  </DialogContent>
</Dialog>
```

### Inline Edit (Status)
✅ Click "todo" pill → Dropdown appears → Select "in_progress" → Auto-save
❌ Don't require separate "Save" button for simple fields

## Trade-offs

- **Inline editing vs Modal forms**: Inline for quick edits, modals for creation. Balances speed with completeness.
- **Client-side filtering**: Simpler to implement, works well for <1000 tasks. May need server-side later.
- **Optimistic updates**: Better UX but requires rollback logic if API fails.

## Verification Criteria
- [ ] Can create workspace/project/task via forms
- [ ] Can edit task inline (name, status, priority)
- [ ] Can drag tasks to reorder
- [ ] Can filter by status and priority
- [ ] Can sort by name and date
- [ ] All changes persist to database

## Implementation Results
✅ **Phase 3.1 - 3.4 Completed**
- **Create Forms**: All three dialogs (CreateWorkspaceDialog, CreateProjectDialog, CreateTaskDialog) implemented with React Hook Form
- **Inline Editing**: TaskRow component with click-to-edit for names, status, and priority dropdowns
- **Filters & Sorting**: TaskFilters toolbar with:
  - Status filter (all, todo, in_progress, done, stuck)
  - Priority filter (all, low, medium, high)
  - Sort by: name, priority, status, due date, created date
  - Clear filters button when no matches
  - Client-side filtering with useMemo for performance

**Not Implemented:**
- Drag and drop (attempted but encountered file corruption issues - deferred)

**Deviations:**
- Skipped drag-and-drop to focus on completing filters/sorting
- Used client-side filtering instead of server-side (simpler, works well for current scale)
