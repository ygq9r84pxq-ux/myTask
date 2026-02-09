import { Filter, SortAsc } from 'lucide-react';

interface TaskFiltersProps {
    statusFilter: string;
    priorityFilter: string;
    sortBy: string;
    onStatusFilterChange: (value: string) => void;
    onPriorityFilterChange: (value: string) => void;
    onSortChange: (value: string) => void;
}

export function TaskFilters({
    statusFilter,
    priorityFilter,
    sortBy,
    onStatusFilterChange,
    onPriorityFilterChange,
    onSortChange,
}: TaskFiltersProps) {
    return (
        <div className="flex items-center gap-4 mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Filters:</span>
            </div>

            <div className="flex items-center gap-2">
                <label className="text-sm text-gray-600">Status:</label>
                <select
                    value={statusFilter}
                    onChange={(e) => onStatusFilterChange(e.target.value)}
                    className="text-sm border border-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary"
                >
                    <option value="all">All</option>
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="done">Done</option>
                    <option value="stuck">Stuck</option>
                </select>
            </div>

            <div className="flex items-center gap-2">
                <label className="text-sm text-gray-600">Priority:</label>
                <select
                    value={priorityFilter}
                    onChange={(e) => onPriorityFilterChange(e.target.value)}
                    className="text-sm border border-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary"
                >
                    <option value="all">All</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                </select>
            </div>

            <div className="flex items-center gap-2 ml-auto">
                <SortAsc className="w-4 h-4 text-gray-500" />
                <label className="text-sm text-gray-600">Sort by:</label>
                <select
                    value={sortBy}
                    onChange={(e) => onSortChange(e.target.value)}
                    className="text-sm border border-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary"
                >
                    <option value="createdAt">Created Date</option>
                    <option value="name">Name</option>
                    <option value="priority">Priority</option>
                    <option value="status">Status</option>
                    <option value="dueDate">Due Date</option>
                </select>
            </div>
        </div>
    );
}
