/* =========================================================
   My Work — Custom 404 Page
   ========================================================= */

import { icon } from '../components/icons.js';

export function renderNotFoundPage(container) {
  container.innerHTML = `
    <div class="card empty-state page-enter" style="padding:56px 24px;">
      <div class="empty-icon" style="width:78px;height:78px;font-size:1.7rem;font-weight:800;">
        ৪০৪
      </div>
      <h2 class="empty-title" style="font-size:1.35rem;">পৃষ্ঠাটি খুঁজে পাওয়া যায়নি</h2>
      <p class="empty-text">দুঃখিত, আপনি যে লিংকটি খুঁজছেন তা সঠিক নয় বা সরানো হয়েছে।</p>
      <a href="/" data-link class="btn btn-primary mt-2">
        ${icon('home')} ড্যাশবোর্ডে ফিরে যান
      </a>
    </div>
  `;
}
