import { renderTasksListPage } from './tasks.js';

export function renderRunningPage(container) {
  renderTasksListPage(container, {
    title: 'চলমান কাজ',
    subtitle: 'যে কাজগুলোতে আপনি বর্তমানে কাজ করছেন।',
    fixedStatus: 'running',
    emptyTitle: 'বর্তমানে কোনো চলমান কাজ নেই',
    emptyText: 'যেকোনো কাজের মেনু থেকে "চলমান করুন" নির্বাচন করে এখানে নিয়ে আসুন।'
  });
}
