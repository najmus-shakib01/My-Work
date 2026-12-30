import { renderTasksListPage } from './tasks.js';

export function renderOverduePage(container) {
  renderTasksListPage(container, {
    title: 'মেয়াদোত্তীর্ণ কাজ',
    subtitle: 'যে কাজগুলোর নির্ধারিত সময়সীমা পেরিয়ে গেছে সেগুলো দ্রুত শেষ করুন।',
    fixedStatus: 'overdue',
    emptyTitle: 'কোনো মেয়াদোত্তীর্ণ কাজ নেই!',
    emptyText: 'দারুণ! আপনি সব সময়সীমা মেনে কাজ করছেন।'
  });
}
