import { renderTasksListPage } from './tasks.js';

export function renderPendingPage(container) {
  renderTasksListPage(container, {
    title: 'বাকি থাকা কাজ',
    subtitle: 'যে কাজগুলো এখনো শুরু করা হয়নি সেগুলোর তালিকা।',
    fixedStatus: 'pending',
    emptyTitle: 'কোনো বাকি কাজ নেই!',
    emptyText: 'অসাধারণ! আপনার কোনো অসম্পূর্ণ বাকি কাজ নেই।'
  });
}
