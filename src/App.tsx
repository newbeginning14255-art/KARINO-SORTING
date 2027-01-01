import { useMemo, useState } from 'react'
import {
  LayoutDashboard, Truck, ShoppingBasket, Users, Wallet, Package,
  ChartNoAxesCombined, Settings, Bell, Search, Plus, ArrowDownLeft,
  ArrowUpLeft, Sprout, Boxes, ReceiptText, CalendarDays, ChevronLeft,
  MoreHorizontal, Leaf, Menu, X, Download, Trash2, CheckCircle2
} from 'lucide-react'

type Entry = {
  id: number; product: string; farmer: string; count: number; weight: number;
  pallets: number; fee: number; paid: number; date: string
}
type Sale = {
  id: number; product: string; buyer: string; weight: number; pallets: number;
  price: number; paid: number; date: string
}
const money = (n: number) => new Intl.NumberFormat('fa-IR').format(Math.round(n)) + ' تومان'
const digits = (n: number) => new Intl.NumberFormat('fa-IR').format(n)
const today = () => new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' }).format(new Date())

const initialEntries: Entry[] = [
  { id: 1001, product: 'گوجه‌فرنگی', farmer: 'علی رضایی', count: 120, weight: 2400, pallets: 8, fee: 18000, paid: 20000000, date: '۱۴۰۵/۱۰/۱۰' },
  { id: 1002, product: 'خیار', farmer: 'حسین محمدی', count: 85, weight: 1700, pallets: 6, fee: 22000, paid: 15000000, date: '۱۴۰۵/۱۰/۱۰' },
  { id: 1003, product: 'فلفل دلمه‌ای', farmer: 'مهدی کریمی', count: 64, weight: 960, pallets: 4, fee: 25000, paid: 0, date: '۱۴۰۵/۱۰/۰۹' }
]
const initialSales: Sale[] = [
  { id: 5001, product: 'گوجه‌فرنگی', buyer: 'بازرگانی بهار', weight: 850, pallets: 3, price: 32000, paid: 20000000, date: '۱۴۰۵/۱۰/۱۰' },
  { id: 5002, product: 'خیار', buyer: 'فروشگاه سبزینه', weight: 500, pallets: 2, price: 35000, paid: 17500000, date: '۱۴۰۵/۱۰/۰۹' }
]

const nav = [
  { id: 'dashboard', label: 'داشبورد', icon: LayoutDashboard },
  { id: 'entry', label: 'ورود بار', icon: Truck },
  { id: 'sales', label: 'فروش بار', icon: ShoppingBasket },
  { id: 'people', label: 'کشاورزان و خریداران', icon: Users },
  { id: 'accounts', label: 'حساب‌ها و تسویه', icon: Wallet },
  { id: 'inventory', label: 'موجودی محصولات', icon: Package },
  { id: 'reports', label: 'گزارش‌ها', icon: ChartNoAxesCombined },
]

export default function App() {
  const [page, setPage] = useState('dashboard')
  const [entries, setEntries] = useState<Entry[]>(() => {
    try { return JSON.parse(localStorage.getItem('ks_entries') || 'null') || initialEntries } catch { return initialEntries }
  })
  const [sales, setSales] = useState<Sale[]>(() => {
    try { return JSON.parse(localStorage.getItem('ks_sales') || 'null') || initialSales } catch { return initialSales }
  })
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState<'entry' | 'sale' | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [entryForm, setEntryForm] = useState({ product: 'گوجه‌فرنگی', farmer: '', count: '0', weight: '', pallets: '', fee: '', paid: '0' })
  const [saleForm, setSaleForm] = useState({ product: 'گوجه‌فرنگی', buyer: '', weight: '', pallets: '', price: '', paid: '0' })

  const persistEntries = (next: Entry[]) => { setEntries(next); localStorage.setItem('ks_entries', JSON.stringify(next)) }
  const persistSales = (next: Sale[]) => { setSales(next); localStorage.setItem('ks_sales', JSON.stringify(next)) }
  const totalIn = entries.reduce((s, x) => s + x.weight, 0)
  const totalOut = sales.reduce((s, x) => s + x.weight, 0)
  const salesTotal = sales.reduce((s, x) => s + x.weight * x.price, 0)
  const entryTotal = entries.reduce((s, x) => s + x.weight * x.fee, 0)
  const receivable = sales.reduce((s, x) => s + x.weight * x.price - x.paid, 0)
  const payable = entries.reduce((s, x) => s + x.weight * x.fee - x.paid, 0)
  const inventory = Math.max(0, totalIn - totalOut)
  const pageTitle = nav.find(n => n.id === page)?.label || 'داشبورد'
  const filteredEntries = useMemo(() => entries.filter(x => `${x.product} ${x.farmer}`.includes(search)), [entries, search])
  const filteredSales = useMemo(() => sales.filter(x => `${x.product} ${x.buyer}`.includes(search)), [sales, search])

  const notify = (msg: string) => { setToast(msg); window.setTimeout(() => setToast(''), 2600) }
  const addEntry = () => {
    if (!entryForm.farmer.trim() || Number(entryForm.weight) <= 0 || Number(entryForm.fee) <= 0) return notify('نام کشاورز، وزن و فی را وارد کنید.')
    const row: Entry = { id: Date.now(), product: entryForm.product, farmer: entryForm.farmer, count: Number(entryForm.count), weight: Number(entryForm.weight), pallets: Number(entryForm.pallets), fee: Number(entryForm.fee), paid: Number(entryForm.paid), date: today() }
    persistEntries([row, ...entries]); setModal(null); setEntryForm({ product: 'گوجه‌فرنگی', farmer: '', count: '0', weight: '', pallets: '', fee: '', paid: '0' }); notify('ورود بار ثبت شد.')
  }
  const addSale = () => {
    if (!saleForm.buyer.trim() || Number(saleForm.weight) <= 0 || Number(saleForm.price) <= 0) return notify('نام خریدار، وزن و قیمت را وارد کنید.')
    if (Number(saleForm.weight) > inventory) return notify('وزن فروش از موجودی آزمایشی بیشتر است.')
    const row: Sale = { id: Date.now(), product: saleForm.product, buyer: saleForm.buyer, weight: Number(saleForm.weight), pallets: Number(saleForm.pallets), price: Number(saleForm.price), paid: Number(saleForm.paid), date: today() }
    persistSales([row, ...sales]); setModal(null); setSaleForm({ product: 'گوجه‌فرنگی', buyer: '', weight: '', pallets: '', price: '', paid: '0' }); notify('فروش ثبت شد.')
  }
  const exportBackup = () => {
    const blob = new Blob([JSON.stringify({ entries, sales }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'karino-sorting-backup.json'; a.click(); URL.revokeObjectURL(url)
  }
  const removeEntry = (id: number) => { persistEntries(entries.filter(x => x.id !== id)); notify('رکورد حذف شد.') }
  const removeSale = (id: number) => { persistSales(sales.filter(x => x.id !== id)); notify('رکورد حذف شد.') }

  const sidebar = <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
    <div className="brand"><div className="brand-mark"><Leaf size={23}/></div><div><b>KARINO</b><small>SORTING MANAGEMENT</small></div>{mobileOpen && <button className="icon-btn close-mobile" onClick={() => setMobileOpen(false)}><X/></button>}</div>
    <div className="branch"><span className="live-dot"/><div><b>مرکز سورتینگ</b><small>پنل مدیریت مجموعه</small></div><MoreHorizontal size={18}/></div>
    <div className="nav-caption">منوی اصلی</div>
    <nav>{nav.map(item => { const Icon = item.icon; return <button key={item.id} className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => { setPage(item.id); setMobileOpen(false) }}><Icon size={19}/><span>{item.label}</span>{page === item.id && <ChevronLeft size={16} className="nav-arrow"/>}</button> })}</nav>
    <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><Sprout size={19}/></div><b>مدیریت هوشمندتر</b><p>همه اطلاعات سورتینگ، یک‌جا و منظم.</p></div><div className="version">KARINO SORTING <span>نسخه آزمایشی ۰.۱</span></div></div>
  </aside>

  return <div className="app-shell">
    {sidebar}
    {mobileOpen && <div className="scrim" onClick={() => setMobileOpen(false)}/>}
    <main className="main">
      <header className="topbar"><div className="top-left"><button className="icon-btn mobile-menu" onClick={() => setMobileOpen(true)}><Menu/></button><div><div className="eyebrow">پنل مدیریت سورتینگ</div><h1>{pageTitle}</h1></div></div><div className="top-actions"><div className="date-chip"><CalendarDays size={16}/>{today()}</div><button className="icon-btn notification" onClick={() => notify('فعلاً اعلان جدیدی ندارید.')}><Bell size={18}/><i/></button><div className="avatar">ک</div></div></header>
      <div className="content">
        {page === 'dashboard' && <>
          <section className="welcome"><div><div className="welcome-tag"><span/> نمای کلی مجموعه</div><h2>سلام، خوش اومدید 👋</h2><p>وضعیت امروز سورتینگ رو یک‌جا ببینید و مدیریت کنید.</p></div><div className="welcome-art"><div className="orb orb-one"/><div className="orb orb-two"/><Boxes size={72}/><span>مدیریت دقیق، تصمیم بهتر</span></div></section>
          <div className="section-heading"><div><h3>خلاصه عملکرد</h3><p>آمار بر اساس اطلاعات ثبت‌شده در برنامه</p></div><button className="outline-btn" onClick={exportBackup}><Download size={16}/> دریافت پشتیبان</button></div>
          <section className="stats-grid">
            <Stat title="وزن بار ورودی" value={`${digits(totalIn)} کیلو`} note={`${digits(entries.length)} محموله ثبت‌شده`} icon={<ArrowDownLeft/>} tone="mint"/>
            <Stat title="وزن فروش‌رفته" value={`${digits(totalOut)} کیلو`} note={`${digits(sales.length)} فاکتور فروش`} icon={<ArrowUpLeft/>} tone="blue"/>
            <Stat title="موجودی تقریبی" value={`${digits(inventory)} کیلو`} note="ورودی منهای خروجی" icon={<Package/>} tone="purple"/>
            <Stat title="فروش ثبت‌شده" value={money(salesTotal)} note="مبلغ ناخالص فروش" icon={<Wallet/>} tone="gold"/>
          </section>
          <section className="dashboard-grid">
            <div className="panel activity-panel"><div className="panel-head"><div><h3>گردش بار مجموعه</h3><p>مقایسه وزن ورودی و فروش‌رفته</p></div><span className="period-pill">کل دوره</span></div><div className="bar-chart"><div className="chart-y"><span>۳ تن</span><span>۲ تن</span><span>۱ تن</span><span>۰</span></div><div className="chart-area"><div className="grid-line one"/><div className="grid-line two"/><div className="grid-line three"/><div className="bars"><div className="bar-group"><div className="bar in" style={{height: `${Math.max(8, Math.min(100, totalIn / Math.max(totalIn, 3000) * 100))}%`}}/><div className="bar out" style={{height: `${Math.max(8, Math.min(100, totalOut / Math.max(totalIn, 3000) * 100))}%`}}/><small>کل دوره</small></div><div className="chart-note"><span><i className="legend in-legend"/> ورودی</span><span><i className="legend out-legend"/> فروش</span></div></div></div></div></div>
            <div className="panel balance-panel"><div className="panel-head"><div><h3>وضعیت حساب‌ها</h3><p>مانده‌های ثبت‌شده</p></div><Wallet size={19} className="muted-icon"/></div><div className="balance-row"><div className="balance-icon green"><ArrowDownLeft/></div><div><span>طلب از خریداران</span><b>{money(receivable)}</b></div></div><div className="balance-row"><div className="balance-icon orange"><ArrowUpLeft/></div><div><span>بدهی به کشاورزان</span><b>{money(payable)}</b></div></div><div className="balance-footer"><span>وضعیت بر اساس ثبت‌های آزمایشی</span><CheckCircle2 size={16}/></div></div>
          </section>
          <div className="section-heading table-heading"><div><h3>آخرین ورود بار</h3><p>آخرین محموله‌های ثبت‌شده</p></div><button className="text-btn" onClick={() => setPage('entry')}>مشاهده همه <ChevronLeft size={16}/></button></div>
          <div className="panel table-panel"><table><thead><tr><th>محصول</th><th>کشاورز</th><th>وزن</th><th>پالت</th><th>فی</th><th>تاریخ</th></tr></thead><tbody>{entries.slice(0, 4).map(x => <tr key={x.id}><td><span className="product-dot"/>{x.product}</td><td>{x.farmer}</td><td>{digits(x.weight)} کیلو</td><td>{digits(x.pallets)}</td><td>{money(x.fee)}</td><td>{x.date}</td></tr>)}</tbody></table></div>
        </>}
        {page === 'entry' && <><div className="page-intro"><div><h2>ورود بار به سورتینگ</h2><p>محموله‌های دریافتی از کشاورزان را ثبت و پیگیری کنید.</p></div><button className="primary-btn" onClick={() => setModal('entry')}><Plus size={18}/> ثبت ورود بار</button></div><div className="toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="جست‌وجوی محصول یا کشاورز..."/></div><span className="result-count">{digits(filteredEntries.length)} محموله</span></div><div className="panel table-panel"><table><thead><tr><th>شماره رسید</th><th>محصول</th><th>کشاورز</th><th>تعداد</th><th>وزن</th><th>پالت</th><th>فی</th><th>مانده</th><th>عملیات</th></tr></thead><tbody>{filteredEntries.map(x => <tr key={x.id}><td>#{digits(x.id).slice(-4)}</td><td>{x.product}</td><td>{x.farmer}</td><td>{digits(x.count)}</td><td>{digits(x.weight)} کیلو</td><td>{digits(x.pallets)}</td><td>{money(x.fee)}</td><td className={x.weight*x.fee-x.paid > 0 ? 'debt' : 'paid'}>{money(x.weight*x.fee-x.paid)}</td><td><button className="row-action danger" onClick={() => removeEntry(x.id)} title="حذف"><Trash2 size={16}/></button></td></tr>)}</tbody></table>{filteredEntries.length === 0 && <Empty/>}</div></>}
        {page === 'sales' && <><div className="page-intro"><div><h2>فروش محصولات</h2><p>فروش بار به خریداران و وضعیت تسویه را ثبت کنید.</p></div><button className="primary-btn" onClick={() => setModal('sale')}><Plus size={18}/> ثبت فروش</button></div><div className="toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="جست‌وجوی محصول یا خریدار..."/></div><span className="result-count">{digits(filteredSales.length)} فاکتور</span></div><div className="panel table-panel"><table><thead><tr><th>شماره فاکتور</th><th>محصول</th><th>خریدار</th><th>وزن</th><th>پالت</th><th>فی فروش</th><th>مبلغ کل</th><th>مانده</th><th>عملیات</th></tr></thead><tbody>{filteredSales.map(x => <tr key={x.id}><td>#{digits(x.id).slice(-4)}</td><td>{x.product}</td><td>{x.buyer}</td><td>{digits(x.weight)} کیلو</td><td>{digits(x.pallets)}</td><td>{money(x.price)}</td><td>{money(x.weight*x.price)}</td><td className={x.weight*x.price-x.paid > 0 ? 'debt' : 'paid'}>{money(x.weight*x.price-x.paid)}</td><td><button className="row-action danger" onClick={() => removeSale(x.id)} title="حذف"><Trash2 size={16}/></button></td></tr>)}</tbody></table>{filteredSales.length === 0 && <Empty/>}</div></>}
        {page === 'people' && <><div className="page-intro"><div><h2>کشاورزان و خریداران</h2><p>فهرست طرف‌حساب‌ها در نسخه آزمایشی.</p></div></div><div className="people-grid"><PersonCard title="کشاورزان" icon={<Sprout/>} names={[...new Set(entries.map(x => x.farmer))]} subtitle="تأمین‌کنندگان بار"/><PersonCard title="خریداران" icon={<Users/>} names={[...new Set(sales.map(x => x.buyer))]} subtitle="طرف‌حساب‌های فروش"/></div></>}
        {page === 'accounts' && <><div className="page-intro"><div><h2>حساب‌ها و تسویه</h2><p>مانده حساب‌های ناشی از ورود بار و فروش ثبت‌شده.</p></div></div><div className="stats-grid"><Stat title="بدهی به کشاورزان" value={money(payable)} note="مانده خرید بار" icon={<ArrowUpLeft/>} tone="gold"/><Stat title="طلب از خریداران" value={money(receivable)} note="مانده فروش بار" icon={<ArrowDownLeft/>} tone="mint"/></div><div className="panel info-panel"><Wallet/><div><b>یادآوری نسخه آزمایشی</b><p>در این نسخه مانده‌ها از مبلغ کل هر ثبت منهای مبلغ پرداخت‌شده محاسبه می‌شوند. دفتر تفصیلی و ثبت تراکنش‌های چندمرحله‌ای در مرحله بعد تکمیل می‌شود.</p></div></div></>}
        {page === 'inventory' && <><div className="page-intro"><div><h2>موجودی محصولات</h2><p>نمای کلی موجودی بر اساس وزن ورودی و فروش ثبت‌شده.</p></div></div><div className="panel table-panel"><table><thead><tr><th>محصول</th><th>وزن ورودی</th><th>وزن فروخته‌شده</th><th>موجودی تقریبی</th></tr></thead><tbody>{[...new Set([...entries.map(x=>x.product), ...sales.map(x=>x.product)])].map(p => { const incoming=entries.filter(x=>x.product===p).reduce((s,x)=>s+x.weight,0); const outgoing=sales.filter(x=>x.product===p).reduce((s,x)=>s+x.weight,0); return <tr key={p}><td>{p}</td><td>{digits(incoming)} کیلو</td><td>{digits(outgoing)} کیلو</td><td className="paid">{digits(incoming-outgoing)} کیلو</td></tr> })}</tbody></table></div></>}
        {page === 'reports' && <><div className="page-intro"><div><h2>گزارش‌های مدیریتی</h2><p>خلاصه عملکرد مالی و گردش محصولات.</p></div><button className="outline-btn" onClick={exportBackup}><Download size={16}/> پشتیبان اطلاعات</button></div><div className="report-grid"><Report title="مجموع وزن ورودی" value={`${digits(totalIn)} کیلو`} icon={<Truck/>}/><Report title="مجموع وزن فروش" value={`${digits(totalOut)} کیلو`} icon={<ShoppingBasket/>}/><Report title="مبلغ فروش" value={money(salesTotal)} icon={<Wallet/>}/><Report title="مانده موجودی" value={`${digits(inventory)} کیلو`} icon={<Package/>}/></div><div className="panel info-panel"><ReceiptText/><div><b>گزارش آزمایشی</b><p>اطلاعات این گزارش از رکوردهای فعلی برنامه محاسبه می‌شود. برای گزارش مالی نهایی، بهای تمام‌شده، ضایعات، هزینه سورت و تراکنش‌های تفصیلی باید جداگانه ثبت شوند.</p></div></div></>}
      </div>
      <footer className="footer"><span>© KARINO SORTING</span><span>نسخه آزمایشی · اطلاعات روی همین دستگاه ذخیره می‌شود</span></footer>
    </main>
    {modal && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setModal(null) }}><div className="modal"><div className="modal-head"><div><span className="modal-kicker">فرم ثبت اطلاعات</span><h3>{modal === 'entry' ? 'ثبت ورود بار جدید' : 'ثبت فروش جدید'}</h3></div><button className="icon-btn" onClick={() => setModal(null)}><X/></button></div>{modal === 'entry' ? <div className="form-grid"><Field label="نوع محصول"><select value={entryForm.product} onChange={e=>setEntryForm({...entryForm,product:e.target.value})}><option>گوجه‌فرنگی</option><option>خیار</option><option>فلفل دلمه‌ای</option><option>سیب‌زمینی</option><option>پیاز</option><option>سایر</option></select></Field><Field label="نام کشاورز"><input value={entryForm.farmer} onChange={e=>setEntryForm({...entryForm,farmer:e.target.value})} placeholder="نام و نام خانوادگی"/></Field><Field label="تعداد"><input type="number" value={entryForm.count} onChange={e=>setEntryForm({...entryForm,count:e.target.value})}/></Field><Field label="وزن (کیلوگرم)"><input type="number" value={entryForm.weight} onChange={e=>setEntryForm({...entryForm,weight:e.target.value})} placeholder="مثلاً ۱۲۰۰"/></Field><Field label="تعداد پالت"><input type="number" value={entryForm.pallets} onChange={e=>setEntryForm({...entryForm,pallets:e.target.value})}/></Field><Field label="فی (تومان / کیلو)"><input type="number" value={entryForm.fee} onChange={e=>setEntryForm({...entryForm,fee:e.target.value})}/></Field><Field label="مبلغ پرداخت‌شده (تومان)"><input type="number" value={entryForm.paid} onChange={e=>setEntryForm({...entryForm,paid:e.target.value})}/></Field><div className="form-total"><span>مبلغ کل محموله</span><b>{money(Number(entryForm.weight||0)*Number(entryForm.fee||0))}</b></div></div> : <div className="form-grid"><Field label="نوع محصول"><select value={saleForm.product} onChange={e=>setSaleForm({...saleForm,product:e.target.value})}><option>گوجه‌فرنگی</option><option>خیار</option><option>فلفل دلمه‌ای</option><option>سیب‌زمینی</option><option>پیاز</option><option>سایر</option></select></Field><Field label="نام خریدار"><input value={saleForm.buyer} onChange={e=>setSaleForm({...saleForm,buyer:e.target.value})} placeholder="نام خریدار یا شرکت"/></Field><Field label="وزن فروش (کیلوگرم)"><input type="number" value={saleForm.weight} onChange={e=>setSaleForm({...saleForm,weight:e.target.value})}/></Field><Field label="تعداد پالت"><input type="number" value={saleForm.pallets} onChange={e=>setSaleForm({...saleForm,pallets:e.target.value})}/></Field><Field label="فی فروش (تومان / کیلو)"><input type="number" value={saleForm.price} onChange={e=>setSaleForm({...saleForm,price:e.target.value})}/></Field><Field label="مبلغ دریافت‌شده (تومان)"><input type="number" value={saleForm.paid} onChange={e=>setSaleForm({...saleForm,paid:e.target.value})}/></Field><div className="form-total"><span>مبلغ کل فروش</span><b>{money(Number(saleForm.weight||0)*Number(saleForm.price||0))}</b></div></div>}<div className="modal-actions"><button className="outline-btn" onClick={()=>setModal(null)}>انصراف</button><button className="primary-btn" onClick={modal==='entry'?addEntry:addSale}>ثبت اطلاعات</button></div></div></div>}
    {toast && <div className="toast"><CheckCircle2 size={18}/>{toast}</div>}
  </div>
}

function Stat({title,value,note,icon,tone}:{title:string;value:string;note:string;icon:React.ReactNode;tone:string}) { return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div className="stat-title">{title}</div><strong>{value}</strong><small>{note}</small></div> }
function Field({label,children}:{label:string;children:React.ReactNode}) { return <label className="field"><span>{label}</span>{children}</label> }
function Empty() { return <div className="empty-state"><Package size={28}/><b>موردی پیدا نشد</b><span>برای شروع، یک مورد جدید ثبت کنید.</span></div> }
function PersonCard({title,icon,names,subtitle}:{title:string;icon:React.ReactNode;names:string[];subtitle:string}) { return <div className="panel person-card"><div className="person-head"><div className="person-icon">{icon}</div><div><h3>{title}</h3><p>{subtitle}</p></div><b>{digits(names.length)}</b></div>{names.length ? names.map(n=><div className="person-row" key={n}><span className="person-avatar">{n.slice(0,1)}</span>{n}<span className="person-status">ثبت‌شده</span></div>) : <Empty/>}</div> }
function Report({title,value,icon}:{title:string;value:string;icon:React.ReactNode}) { return <div className="panel report-card"><div>{icon}</div><span>{title}</span><b>{value}</b></div> }
