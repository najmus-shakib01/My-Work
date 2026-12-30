/* =========================================================
   My Work — Skeleton Loading Screens
   ========================================================= */

export function renderDashboardSkeleton() {
  return `
    <div class="page-enter">
      <div class="skeleton" style="height:124px;border-radius:24px;margin-bottom:20px;"></div>
      <div class="stats-grid">
        ${Array(4).fill('<div class="skeleton" style="height:112px;border-radius:18px;"></div>').join('')}
      </div>
      <div class="dashboard-grid">
        <div class="dashboard-stack">
          <div class="card">
            <div class="skeleton" style="height:22px;width:160px;margin-bottom:14px;"></div>
            <div class="skeleton" style="height:74px;margin-bottom:10px;"></div>
            <div class="skeleton" style="height:74px;"></div>
          </div>
        </div>
        <div class="dashboard-stack">
          <div class="card">
            <div class="skeleton" style="height:22px;width:140px;margin-bottom:14px;"></div>
            <div class="skeleton" style="height:14px;margin-bottom:10px;"></div>
            <div class="skeleton" style="height:56px;"></div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderListSkeleton(count = 4) {
  return `
    <div class="task-list page-enter">
      ${Array(count).fill('<div class="skeleton" style="height:96px;border-radius:18px;"></div>').join('')}
    </div>
  `;
}
