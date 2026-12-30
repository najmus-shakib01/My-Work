import { renderTasksListPage } from './tasks.js';

export function renderCompletedPage(container) {
  renderTasksListPage(container, {
    title: 'সম্পন্ন কাজ',
    subtitle: 'আপনার সফলভাবে শেষ করা সকল কাজের ইতিহাস।',
    fixedStatus: 'completed',
    emptyTitle: 'এখনো কোনো কাজ সম্পন্ন হয়নি',
    emptyText: 'কাজ শেষ করে টিক চিহ্নে ক্লিক করলেই তা এখানে সংরক্ষিত থাকবে।'
  });
}
