# Shift Management

## Teknoloji

- **React 18+** - UI library
- **Vite** - Build tool
- **TanStack Query** - Server state management
- **Axios** - HTTP client
- **json-server** - Mock REST API
- **date-fns** - Date utilities
- **TailwindCSS** - Styling

## Başlarken

### Gereksinimler

- Node.js 18+
- npm

### Kurulum

```bash
npm install
```

### Uygulamayı Çalıştırma

İki ayrı terminal açmanız gerekmektedir:

**Terminal 1 - API Server (json-server):**

```bash
npm run server
```

Runs json-server on `http://localhost:3001`

**Terminal 2 - Development Server (Vite):**

```bash
npm run dev
```

Runs the app on `http://localhost:3000`

### Build for Production

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Project Structure

```
/src
  /app
  /features/shifts
    shift.api.js
    shift.utils.js
    useShifts.js
    useCreateShift.js
    useUpdateShift.js
    ShiftCalendar.jsx
    ShiftTimeline.jsx
    ShiftCard.jsx
    ShiftModal.jsx
  /components/ui
  /shared
```

## API

Uygulama, `/api` isteklerini json-server'a yönlendirir. Veriler `db.json` dosyasında saklanır.

## Varsayımlar ve İşleyiş

- Kullanıcılar **Manager** veya **Employee** olarak giriş yapabilir.

- **Employee (Çalışan)**:
  - Kendi shift’lerini **haftalık, aylık ve liste/timeline görünümünde** görüntüleyebilir ve listeleyebilir.
  - Takvim üzerinden veya liste üzerinden yeni shift oluşturabilir; oluşturulan shiftler **taslak (draft)** olarak kaydedilir.
  - Shift’leri düzenleyemez veya onaylayamaz; bu yetki sadece manager’a aittir.

- **Manager (Yönetici)**:
  - Kendi shift’lerini ve bağlı olduğu çalışanların shiftlerini görüntüleyebilir.
  - Shiftleri kişi bazlı filtreleyebilir veya tümünü bir arada görebilir.
  - Taslak olarak oluşturulmuş shiftleri **onaylayabilir veya iptal edebilir**, hem modal form içindeki hem de tablo/list üzerindeki butonlar aracılığıyla.
  - Kendisi veya çalışanları için yeni shift oluşturabilir ve düzenleyebilir; bu işlemler **haftalık, aylık veya liste görünümünde**, takvimden veya direkt listeden yapılabilir.

- **Shift Davranışları ve Varsayımlar**:
  - Oluşturulan shiftler varsayılan olarak **taslak** statüsünde olur.
  - Aynı zaman diliminde bir çalışan için birden fazla shift oluşturulamaz; çakışmalar UI tarafından engellenir.
  - Gece vardiyaları (örn. 22:00 – 06:00) desteklenir.
  - Taslak shiftlerin aktif hale gelmesi için manager onayı gereklidir.

## Cache Yaklaşımı

Server state yönetimi için **TanStack Query** kullanılmıştır.

- Shift verileri `useQuery` ile `['shifts']` query key’i üzerinden çekilmektedir.
- Global `QueryClient` konfigürasyonunda:
  - `staleTime: 5 dakika` olarak belirlenmiştir. Bu sayede 5 dakika boyunca veri "fresh" kabul edilir ve gereksiz tekrar fetch işlemleri engellenir.
  - `retry: 1` ile basit hata toleransı sağlanmıştır.

### Optimistic Update

Shift oluşturma ve güncelleme işlemlerinde `useMutation` ile optimistic update uygulanmıştır:

- `onMutate`:
  - İlgili query iptal edilir (`cancelQueries`)
  - Mevcut cache snapshot’ı saklanır
  - `setQueryData` ile UI anında güncellenir
- `onError`:
  - Hata durumunda önceki cache geri yüklenir (rollback)
- `onSettled`:
  - `invalidateQueries` ile veri tekrar senkronize edilir

Bu yaklaşım sayesinde:

- Anlık UI geri bildirimi sağlanır
- Algılanan gecikme azaltılır
- Veri tutarlılığı korunur
- Gereksiz tam sayfa refetch işlemleri engellenir

## Build & Performans Optimizasyonları

### Build Süreci

Proje build aracı olarak **Vite** kullanmaktadır. Production build sırasında:

- Tree-shaking uygulanır
- Kod minify edilir
- Gereksiz importlar temizlenir

### Server State Optimizasyonu

- TanStack Query ile aynı verinin tekrar tekrar fetch edilmesi engellenmiştir.
- `staleTime` kullanımı sayesinde 5 dakika boyunca tekrar istek atılmaz.
- Invalidation sadece `['shifts']` query key’i için yapılır; global refetch tetiklenmez.

### Rendering Optimizasyonu

Aşağıdaki derived state’ler `useMemo` ile memoize edilmiştir:

- `employeesMap`
- `visibleShifts`
- `shiftsByDate`
- `weekDays`

Bu sayede:

- Büyük veri setlerinde gereksiz yeniden hesaplama engellenir
- Gereksiz re-render sayısı azaltılır

Veri filtreleme, gruplama ve sıralama işlemleri ayrı utility fonksiyonlarında tutulmuştur. Bu sayede render fonksiyonu sade ve performans odaklı kalmıştır.

### Kullanıcı Deneyimi

- Optimistic update ile anlık UI güncellemesi sağlanmıştır.
- Loading ve error state’leri açık şekilde ele alınmıştır.
- Feature-based modüler mimari sayesinde gereksiz component bağımlılıkları azaltılmıştır.

## Login Bilgileri

Şu kullanıcılar ve şifre ile giriş yapabilirsiniz:

| Rol      | Kullanıcı Adı | Şifre |
| -------- | ------------- | ----- |
| Manager  | manager1      | 123   |
| Manager  | manager2      | 123   |
| Employee | employee1     | 123   |
| Employee | employee2     | 123   |
| Employee | employee3     | 123   |
| Employee | employee4     | 123   |
| Employee | employee5     | 123   |
