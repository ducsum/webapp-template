const metrics = [
  { label: "Dự án đang hoạt động", value: "12", change: "+2 trong tháng" },
  { label: "Công việc hoàn thành", value: "84", change: "+12 tuần này" },
  { label: "Thành viên", value: "08", change: "Không đổi" },
];

const activities = [
  { title: "Cập nhật kế hoạch triển khai", detail: "Nguyễn Minh · Dự án A", time: "10 phút trước", status: "Đã cập nhật" },
  { title: "Hoàn thành hồ sơ nghiệm thu", detail: "Trần An · Dự án B", time: "1 giờ trước", status: "Hoàn thành" },
  { title: "Tạo công việc mới", detail: "Lê Bình · Dự án C", time: "Hôm qua", status: "Mới" },
];

export default function HomePage() {
  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="Workspace trang chủ">
          <span className="brand-mark">W</span>
          <span>Workspace</span>
        </a>
        <div className="workspace-switcher">
          <span className="workspace-avatar">A</span>
          <span><strong>Acme Workspace</strong><small>Gói Professional</small></span>
          <span className="switcher-chevron">⌄</span>
        </div>
        <nav className="primary-nav" aria-label="Điều hướng chính">
          <p className="nav-label">TỔNG QUAN</p>
          <a className="nav-item active" href="#"><span>▦</span> Tổng quan</a>
          <a className="nav-item" href="#"><span>▤</span> Dự án</a>
          <a className="nav-item" href="#"><span>✓</span> Công việc</a>
          <a className="nav-item" href="#"><span>♙</span> Thành viên</a>
          <p className="nav-label nav-label-spaced">KHÔNG GIAN LÀM VIỆC</p>
          <a className="nav-item" href="#"><span>◷</span> Hoạt động</a>
          <a className="nav-item" href="#"><span>⚙</span> Cài đặt</a>
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><strong>Cần trợ giúp?</strong><p>Xem hướng dẫn sử dụng Workspace.</p><a href="#">Trung tâm trợ giúp →</a></div>
          <div className="user-card"><span className="user-avatar">DS</span><span><strong>Đức Sơn</strong><small>Quản trị viên</small></span><span className="switcher-chevron">···</span></div>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <strong>Tổng quan</strong></div>
          <div className="topbar-actions"><button className="icon-button" aria-label="Thông báo">♧</button><span className="topbar-divider" /><span className="topbar-date">Thứ Sáu, 07 tháng 11, 2026</span></div>
        </header>

        <div className="content">
          <section className="welcome-row">
            <div><p className="eyebrow">KHÔNG GIAN LÀM VIỆC CỦA BẠN</p><h1>Chào buổi sáng, Đức Sơn <span>✦</span></h1><p className="muted">Đây là những gì đang diễn ra trong workspace hôm nay.</p></div>
            <button className="primary-button">＋ Tạo mới</button>
          </section>

          <section className="metric-grid" aria-label="Chỉ số tổng quan">
            {metrics.map((metric, index) => <article className="metric-card" key={metric.label}><div className="metric-card-top"><span>{metric.label}</span><span className={`metric-icon metric-icon-${index + 1}`}>{["▦", "✓", "♙"][index]}</span></div><strong className="metric-value">{metric.value}</strong><span className="metric-change">{metric.change}</span></article>)}
          </section>

          <section className="dashboard-grid">
            <article className="panel-card activity-panel">
              <div className="panel-heading"><div><h2>Hoạt động gần đây</h2><p>Cập nhật mới nhất trong workspace</p></div><button className="text-button">Xem tất cả →</button></div>
              <div className="activity-list">{activities.map((item, index) => <div className="activity-item" key={item.title}><span className={`activity-dot dot-${index + 1}`} /><div className="activity-copy"><strong>{item.title}</strong><span>{item.detail}</span></div><span className="activity-status">{item.status}</span><time>{item.time}</time></div>)}</div>
            </article>
            <article className="panel-card quick-panel">
              <div className="panel-heading"><div><h2>Truy cập nhanh</h2><p>Các khu vực thường dùng</p></div></div>
              <a className="quick-link" href="#"><span className="quick-icon purple">▤</span><span><strong>Quản lý dự án</strong><small>Theo dõi tiến độ và đầu việc</small></span><b>→</b></a>
              <a className="quick-link" href="#"><span className="quick-icon blue">♙</span><span><strong>Thành viên</strong><small>Quản lý nhóm làm việc</small></span><b>→</b></a>
              <a className="quick-link" href="#"><span className="quick-icon green">⚙</span><span><strong>Cài đặt workspace</strong><small>Tùy chỉnh không gian làm việc</small></span><b>→</b></a>
            </article>
          </section>
          <footer className="page-footer">Workspace Starter <span>•</span> Nền tảng khởi tạo sản phẩm</footer>
        </div>
      </section>
    </main>
  );
}
