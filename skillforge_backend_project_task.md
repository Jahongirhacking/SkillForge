# SkillForge --- NestJS Backend Engineering Project

> **Maqsad:** NestJS, TypeORM va PostgreSQL yordamida real biznes
> qoidalariga ega platforma yaratish. Loyiha davomida database design,
> entity relations, authentication, authorization, transactions, query
> optimization, background jobs, caching, testing va production-ready
> backend amaliyotlari o'rganiladi.

------------------------------------------------------------------------

## 1. Loyiha haqida

**SkillForge** --- amaliy workshop va qisqa kurslarni tashkil qilish
platformasi.

Platformada: - Student workshoplarni qidiradi, ro'yxatdan o'tadi,
qatnashadi va review qoldiradi. - Instructor workshop yaratadi, dars
seanslarini rejalashtiradi va qatnashuvni belgilaydi. - Admin
platformadagi foydalanuvchilar va kontentni boshqaradi.

Bu oddiy CRUD loyiha emas. Asosiy e'tibor biznes qoidalarini to'g'ri
modellashtirish, ma'lumotlar yaxlitligi, parallel so'rovlar, xavfsizlik
va samaradorlikka qaratiladi.

### 1.1. Rollar

Bitta `User` entity ishlatiladi. Student, Instructor va Admin uchun
alohida jadvallar yaratish shart emas.

  -----------------------------------------------------------------------
  Role                                Imkoniyatlar
  ----------------------------------- -----------------------------------
  `STUDENT`                           Workshoplarni ko'rish,
                                      enroll/cancel qilish, qatnashuvini
                                      ko'rish, review yozish

  `INSTRUCTOR`                        O'z workshoplarini yaratish va
                                      boshqarish, session qo'shish,
                                      enrollment va attendance ko'rish

  `ADMIN`                             Foydalanuvchilar va platforma
                                      kontentini boshqarish
  -----------------------------------------------------------------------

Role qiymatlari enum orqali saqlanadi. Foydalanuvchi role'ini oddiy
profil endpointi orqali o'zgartira olmasligi kerak.

------------------------------------------------------------------------

## 2. Asosiy user flow

### 2.1. Student flow

1.  Student ro'yxatdan o'tadi.
2.  Login qilib access token oladi.
3.  Workshoplar ro'yxatini filter, search va pagination bilan ko'radi.
4.  Workshop tafsilotlarini ochadi.
5.  Workshopda bo'sh joy bo'lsa, enroll qiladi.
6.  Enrollment `CONFIRMED` holatiga o'tadi.
7.  Workshopdagi sessionlarga qatnashadi.
8.  Instructor attendance belgilaydi.
9.  Workshop tugagach student review qoldirishi mumkin.
10. Agar joy bo'lmasa, waitlist'ga qo'shilishi mumkin.

### 2.2. Instructor flow

1.  Instructor login qiladi.
2.  Workshop yaratadi.
3.  Workshopga category va tag biriktiradi.
4.  Workshop uchun bir yoki bir nechta session yaratadi.
5.  Workshopni `PUBLISHED` holatiga o'tkazadi.
6.  Enrollmentlar ro'yxatini ko'radi.
7.  Har bir session bo'yicha qatnashuvni belgilaydi.
8.  Dashboard orqali statistikani ko'radi.

### 2.3. Admin flow

1.  Foydalanuvchilarni ko'radi va boshqaradi.
2.  Noto'g'ri yoki shubhali workshopni yashirishi yoki bekor qilishi
    mumkin.
3.  Audit log orqali muhim o'zgarishlarni tekshiradi.

------------------------------------------------------------------------

## 3. Texnologiyalar

Majburiy asosiy stack:

-   Node.js
-   NestJS
-   TypeScript
-   PostgreSQL
-   TypeORM
-   `@nestjs/config`
-   `class-validator` yoki Zod (bitta yondashuvni tanlang)
-   JWT access token
-   Refresh token rotation
-   Jest
-   Supertest
-   Docker Compose

Keyingi bosqichlarda:

-   Redis
-   BullMQ
-   EventEmitter
-   WebSocket yoki Server-Sent Events
-   Swagger / OpenAPI
-   Structured logging
-   Health checks

Kutubxonalarni o'zingiz tanlashingiz mumkin, lekin nima uchun
tanlaganingizni README'da izohlang.

------------------------------------------------------------------------

## 4. Database dizayni

Avval ER diagram va entity'lar orasidagi munosabatlarni qog'ozda yoki
Mermaid yordamida loyihalang. Keyin entity kodlarini yozing.

### 4.1. Entity'lar

#### User

Maydonlar:

  Field            Type        Izoh
  ---------------- ----------- ------------------------------
  `id`             UUID        Primary key
  `fullName`       varchar     Foydalanuvchi ismi
  `email`          varchar     Unique
  `passwordHash`   varchar     Hashlangan parol
  `role`           enum        STUDENT / INSTRUCTOR / ADMIN
  `status`         enum        ACTIVE / BLOCKED
  `createdAt`      timestamp   Yaratilgan vaqt
  `updatedAt`      timestamp   Oxirgi yangilanish

Talablar: - Email unique bo'lishi kerak. - Parol ochiq ko'rinishda
saqlanmasin. - Password hash API response'larda qaytmasin. - `role` va
`status` qiymatlarini faqat ruxsatli endpointlar o'zgartirsin.

#### Workshop

Maydonlar:

  Field            Type                 Izoh
  ---------------- -------------------- -------------------------------------------
  `id`             UUID                 Primary key
  `instructorId`   UUID                 User FK
  `categoryId`     UUID                 Category FK
  `title`          varchar              Workshop nomi
  `slug`           varchar              Unique URL identifikatori
  `description`    text                 Tavsif
  `price`          numeric              Manfiy bo'lmasin
  `capacity`       integer              Sig'im, 0 dan katta
  `status`         enum                 DRAFT / PUBLISHED / CANCELLED / COMPLETED
  `publishedAt`    timestamp nullable   E'lon qilingan vaqt
  `createdAt`      timestamp            Yaratilgan vaqt
  `updatedAt`      timestamp            Yangilangan vaqt
  `deletedAt`      timestamp nullable   Soft delete uchun

Talablar: - Workshop bitta Instructor'ga tegishli. - Workshop bitta
Category'ga tegishli. - Workshop bir nechta Tag'ga ega bo'lishi
mumkin. - Workshop bir nechta Session'ga ega bo'lishi mumkin. - Faqat
`PUBLISHED` workshoplar public katalogda ko'rinsin. - Instructor faqat
o'z workshopini o'zgartira olsin. - `price >= 0`, `capacity > 0` DB
constraint bilan ham himoyalansin.

#### Category

-   `id`
-   `name` --- unique
-   `slug` --- unique
-   `createdAt`

Category ko'plab workshoplarga tegishli bo'lishi mumkin.

#### Tag

-   `id`
-   `name` --- unique
-   `slug` --- unique

Tag va Workshop orasida Many-to-Many munosabat bo'ladi.

#### Session

-   `id`
-   `workshopId` --- FK
-   `title`
-   `description` --- nullable
-   `startAt`
-   `endAt`
-   `location`
-   `createdAt`

Talablar: - Har bir Session bitta Workshop'ga tegishli. - `endAt`
`startAt` dan keyin bo'lishi kerak. - Session vaqtlari bir-biriga zid
kelmasligi kerak (kamida bir workshop ichida). - Workshop o'chirilganda
Session'lar uchun aniq lifecycle siyosati bo'lsin.

#### Enrollment

Enrollment --- Student va Workshop orasidagi explicit junction entity.

Maydonlar:

-   `id`
-   `studentId` --- User FK
-   `workshopId` --- Workshop FK
-   `status` --- PENDING / CONFIRMED / CANCELLED / COMPLETED
-   `enrolledAt`
-   `cancelledAt` --- nullable
-   `createdAt`
-   `updatedAt`

Talablar: - Bir student bitta workshopga takroran faol enrollment yarata
olmasin. - `(studentId, workshopId)` kombinatsiyasi unique bo'lsin yoki
tarixni saqlash talabiga mos boshqa constraint strategiyasi tanlansin. -
Workshop capacity oshib ketmasin. - Faqat Student enroll qila olsin. -
Student faqat o'z enrollment'ini cancel qila olsin. - Instructor faqat
o'z workshopining enrollmentlarini ko'rsin.

**Muhim:** Student ↔ Workshop biznes nuqtayi nazaridan Many-to-Many.
Lekin Enrollment'da `status`, `enrolledAt`, `cancelledAt` kabi
ma'lumotlar borligi sababli alohida entity sifatida modellashtiriladi.

#### Attendance

-   `id`
-   `enrollmentId` --- Enrollment FK
-   `sessionId` --- Session FK
-   `status` --- PRESENT / ABSENT / LATE / EXCUSED
-   `markedAt`
-   `markedById` --- attendance belgilagan Instructor FK (ixtiyoriy,
    lekin tavsiya etiladi)

Talablar: - Bir Enrollment uchun bitta Session bo'yicha faqat bitta
Attendance yozuvi bo'lsin. - `(enrollmentId, sessionId)` unique. -
Attendance'dagi Enrollment va Session bir xil Workshop'ga tegishli
ekanini tekshiring. - Attendance'ni faqat tegishli workshop Instructor'i
yoki Admin belgilasin.

#### Review

-   `id`
-   `studentId` --- User FK
-   `workshopId` --- Workshop FK
-   `rating` --- 1..5
-   `comment` --- nullable
-   `createdAt`
-   `updatedAt`

Talablar: - Student faqat qatnashgan/tugallangan workshop uchun review
yozsin. - Bir student bir workshop uchun bitta review qoldirsin. -
`(studentId, workshopId)` unique. - Rating 1 dan 5 gacha bo'lsin.

#### Waitlist (advanced)

-   `id`
-   `studentId`
-   `workshopId`
-   `position`
-   `status` --- WAITING / PROMOTED / CANCELLED
-   `createdAt`

Talablar: - Workshop to'lib qolganida student waitlist'ga qo'shila
oladi. - Bitta student bir workshop waitlist'ida bir marta turadi. - Joy
bo'shaganda navbatdagi studentga joy taklif qilinadi. - Bir vaqtning
o'zida ikki studentga bitta bo'sh joy berilmasin.

#### RefreshToken (advanced)

-   `id`
-   `userId`
-   `tokenHash`
-   `expiresAt`
-   `revokedAt` --- nullable
-   `createdAt`
-   `userAgent` --- nullable
-   `ipAddress` --- nullable (maxfiylik siyosatini hisobga oling)

Talablar: - Refresh tokenning o'zi emas, hash'i saqlansin. - Refresh
token rotation ishlasin. - Logout qilinganda token revoke qilinsin. -
Token reuse aniqlansa, tegishli tokenlar oilasini revoke qilish
strategiyasini ko'rib chiqing.

#### Notification (advanced)

-   `id`
-   `userId`
-   `title`
-   `message`
-   `type`
-   `isRead`
-   `createdAt`

#### AuditLog (advanced)

-   `id`
-   `actorId` --- User FK, nullable bo'lishi mumkin
-   `action`
-   `entityType`
-   `entityId`
-   `metadata` --- JSONB
-   `createdAt`

Audit log muhim biznes amallarini yozib boradi. Masalan: workshop
publish/cancel, enrollment status o'zgarishi, attendance belgilanishi,
user block qilinishi.

------------------------------------------------------------------------

## 5. ER diagram

Quyidagi diagram boshlang'ich model. Implementatsiya davomida maydonlar
va constraint'larni aniqlashtirishingiz mumkin.

``` mermaid
erDiagram
    USER ||--o{ WORKSHOP : instructs
    CATEGORY ||--o{ WORKSHOP : categorizes
    WORKSHOP }o--o{ TAG : tagged_with
    WORKSHOP ||--o{ SESSION : contains
    USER ||--o{ ENROLLMENT : enrolls
    WORKSHOP ||--o{ ENROLLMENT : receives
    ENROLLMENT ||--o{ ATTENDANCE : has
    SESSION ||--o{ ATTENDANCE : records
    USER ||--o{ REVIEW : writes
    WORKSHOP ||--o{ REVIEW : receives
    USER ||--o{ WAITLIST : joins
    WORKSHOP ||--o{ WAITLIST : has
    USER ||--o{ REFRESH_TOKEN : owns
    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ AUDIT_LOG : performs

    USER {
        uuid id PK
        string fullName
        string email UK
        string passwordHash
        enum role
        enum status
    }

    WORKSHOP {
        uuid id PK
        uuid instructorId FK
        uuid categoryId FK
        string title
        string slug UK
        text description
        decimal price
        int capacity
        enum status
    }

    CATEGORY {
        uuid id PK
        string name UK
        string slug UK
    }

    TAG {
        uuid id PK
        string name UK
        string slug UK
    }

    SESSION {
        uuid id PK
        uuid workshopId FK
        string title
        timestamp startAt
        timestamp endAt
        string location
    }

    ENROLLMENT {
        uuid id PK
        uuid studentId FK
        uuid workshopId FK
        enum status
        timestamp enrolledAt
        timestamp cancelledAt
    }

    ATTENDANCE {
        uuid id PK
        uuid enrollmentId FK
        uuid sessionId FK
        uuid markedById FK
        enum status
        timestamp markedAt
    }

    REVIEW {
        uuid id PK
        uuid studentId FK
        uuid workshopId FK
        int rating
        text comment
    }

    WAITLIST {
        uuid id PK
        uuid studentId FK
        uuid workshopId FK
        int position
        enum status
    }

    REFRESH_TOKEN {
        uuid id PK
        uuid userId FK
        string tokenHash
        timestamp expiresAt
        timestamp revokedAt
    }

    NOTIFICATION {
        uuid id PK
        uuid userId FK
        string title
        text message
        boolean isRead
    }

    AUDIT_LOG {
        uuid id PK
        uuid actorId FK
        string action
        string entityType
        uuid entityId
        json metadata
    }
```

------------------------------------------------------------------------

## 6. Relationship'larni TypeORM'da ifodalash

### 6.1. One-to-Many: Instructor --- Workshop

``` ts
// user.entity.ts
@OneToMany(() => Workshop, workshop => workshop.instructor)
workshops: Workshop[];

// workshop.entity.ts
@ManyToOne(() => User, user => user.workshops, { nullable: false })
@JoinColumn({ name: 'instructorId' })
instructor: User;

@Column({ type: 'uuid' })
instructorId: string;
```

`@ManyToOne` tomoni owning side hisoblanadi va FK shu jadvalda
joylashadi. `@OneToMany` inverse side bo'lib, o'zi FK yaratmaydi.

### 6.2. Many-to-Many: Workshop --- Tag

``` ts
// workshop.entity.ts
@ManyToMany(() => Tag, tag => tag.workshops)
@JoinTable({ name: 'workshop_tags' })
tags: Tag[];

// tag.entity.ts
@ManyToMany(() => Workshop, workshop => workshop.tags)
workshops: Workshop[];
```

`@JoinTable()` faqat Many-to-Many munosabatning bitta tomonida yoziladi.

### 6.3. Explicit junction entity: Student --- Enrollment --- Workshop

``` ts
// user.entity.ts
@OneToMany(() => Enrollment, enrollment => enrollment.student)
enrollments: Enrollment[];

// workshop.entity.ts
@OneToMany(() => Enrollment, enrollment => enrollment.workshop)
enrollments: Enrollment[];

// enrollment.entity.ts
@ManyToOne(() => User, user => user.enrollments, { nullable: false })
@JoinColumn({ name: 'studentId' })
student: User;

@Column({ type: 'uuid' })
studentId: string;

@ManyToOne(() => Workshop, workshop => workshop.enrollments, {
  nullable: false,
})
@JoinColumn({ name: 'workshopId' })
workshop: Workshop;

@Column({ type: 'uuid' })
workshopId: string;
```

### 6.4. One-to-Many va cascade: Workshop --- Session

``` ts
// workshop.entity.ts
@OneToMany(() => Session, session => session.workshop, {
  cascade: ['insert', 'update'],
})
sessions: Session[];

// session.entity.ts
@ManyToOne(() => Workshop, workshop => workshop.sessions, {
  nullable: false,
  onDelete: 'CASCADE',
})
@JoinColumn({ name: 'workshopId' })
workshop: Workshop;
```

`cascade` TypeORM orqali parent entity saqlanganda child entity'larni
ham saqlashga tegishli. `onDelete: 'CASCADE'` esa database FK siyosati.
Ular bir xil narsa emas.

Workshop'da Session soni nol yoki undan ko'p bo'lishi mumkin. Agar publish qilish uchun kamida bitta Session shart bo'lsa,
bu qoida service/business logic ichida tekshirilishi kerak.

------------------------------------------------------------------------

## 7. API endpoint'lar

Endpoint nomlari tavsiya sifatida berilgan. Kerak bo'lsa o'zgartiring,
lekin REST tamoyillarini saqlang.

Har bir jadvalda route qabul qiladigan **Request DTO** (body yoki query)
va qaytaradigan **Response DTO** ko'rsatilgan. `—` belgisi body/query
yoki response body yo'qligini bildiradi. DTO maydonlari jadvaldan keyin
yozilgan.

**Umumiy qoidalar:**

-   `:id`, `:workshopId` kabi path parametrlar UUID sifatida
    tekshiriladi.
-   `studentId`, `instructorId`, `markedById` body'dan olinmaydi. Ular
    access token'dagi joriy user'dan olinadi.
-   `role`, `status`, `slug`, `publishedAt`, `enrolledAt`, `markedAt`
    kabi maydonlarni server boshqaradi. Ular faqat quyida aniq
    ko'rsatilgan DTO'larda qabul qilinadi.
-   `Update...Dto` da barcha maydonlar optional. Yuborilmagan maydon
    o'zgarmaydi, `null` esa faqat nullable maydonlarda qabul qilinadi.
-   Sana va vaqt ISO 8601 formatida, timezone bilan yuboriladi:
    `2026-12-10T09:00:00Z`.
-   Response'da entity emas, response DTO qaytadi. `passwordHash` va
    `tokenHash` hech qaysi response'da bo'lmaydi.

**Umumiy DTO'lar:**

`PaginationQueryDto` (query) --- list endpointlarining query DTO'lari
shundan meros oladi:

| Field | Type | Majburiy | Qoida |
|---|---|---|---|
| `page` | int | Yo'q | `>= 1`, default `1` |
| `limit` | int | Yo'q | `1..100`, default `20` |

Response'larda qayta ishlatiladigan DTO'lar:

-   `PaginatedDto<T>`: `items: T[]`,
    `meta: { page, limit, total, totalPages }`
-   `UserSummaryDto`: `id`, `fullName`
-   `CategorySummaryDto`, `TagSummaryDto`: `id`, `name`, `slug`
-   `WorkshopSummaryDto`: `id`, `title`, `slug`, `status`

### 7.1. Auth

| Method | Endpoint | Ruxsat | Vazifa | Request DTO | Response DTO |
|---|---|---|---|---|---|
| POST | `/auth/register` | Public | Ro'yxatdan o'tish | `RegisterDto` | `201` `UserResponseDto` |
| POST | `/auth/login` | Public | Login | `LoginDto` | `200` `AuthTokensDto` |
| POST | `/auth/refresh` | Refresh token | Access token yangilash | `RefreshTokenDto` | `200` `AuthTokensDto` |
| POST | `/auth/logout` | Authenticated | Refresh tokenni revoke qilish | `RefreshTokenDto` | `204` — |
| GET | `/auth/me` | Authenticated | Joriy user | — | `200` `UserResponseDto` |

`RegisterDto` (body):

| Field | Type | Majburiy | Qoida |
|---|---|---|---|
| `fullName` | string | Ha | trim, 2--100 belgi |
| `email` | string | Ha | Email format, trim va lowercase, unique |
| `password` | string | Ha | 8--72 belgi |

`role` qabul qilinmaydi: yangi user doim `STUDENT` bo'ladi.

`LoginDto` (body):

| Field | Type | Majburiy | Qoida |
|---|---|---|---|
| `email` | string | Ha | Email format, trim va lowercase |
| `password` | string | Ha | Bo'sh bo'lmasin |

`RefreshTokenDto` (body):

| Field | Type | Majburiy | Qoida |
|---|---|---|---|
| `refreshToken` | string | Ha | Bo'sh bo'lmasin |

Response:

-   `AuthTokensDto`: `accessToken`, `refreshToken`. Rotation sababli
    `/auth/refresh` har safar yangi `refreshToken` ham qaytaradi.
-   `UserResponseDto`: `id`, `fullName`, `email`, `role`, `status`,
    `createdAt`

### 7.2. Workshops

| Method | Endpoint | Ruxsat | Vazifa | Request DTO | Response DTO |
|---|---|---|---|---|---|
| GET | `/workshops` | Public | Published workshoplar | `WorkshopQueryDto` | `200` `PaginatedDto<WorkshopListItemDto>` |
| GET | `/workshops/:id` | Public | Workshop detail | — | `200` `WorkshopDetailDto` |
| POST | `/workshops` | Instructor | Workshop yaratish | `CreateWorkshopDto` | `201` `WorkshopDetailDto` |
| PATCH | `/workshops/:id` | Owner Instructor | Workshop yangilash | `UpdateWorkshopDto` | `200` `WorkshopDetailDto` |
| DELETE | `/workshops/:id` | Owner Instructor/Admin | Soft delete yoki arxivlash | — | `204` — |
| POST | `/workshops/:id/publish` | Owner Instructor | Publish | — | `200` `WorkshopDetailDto` |
| POST | `/workshops/:id/cancel` | Owner Instructor/Admin | Cancel | — | `200` `WorkshopDetailDto` |
| GET | `/instructor/workshops` | Instructor | O'z workshoplari | `ManageWorkshopQueryDto` | `200` `PaginatedDto<WorkshopListItemDto>` |

`CreateWorkshopDto` (body):

| Field | Type | Majburiy | Qoida |
|---|---|---|---|
| `title` | string | Ha | trim, 3--200 belgi |
| `description` | string | Ha | trim, bo'sh bo'lmasin |
| `price` | number | Ha | `>= 0`, ko'pi bilan 2 kasr xona |
| `capacity` | int | Ha | `> 0` |
| `categoryId` | UUID | Ha | Mavjud Category |
| `tagIds` | UUID[] | Yo'q | Takrorlanmasin, har biri mavjud Tag |
| `sessions` | `CreateSessionDto[]` | Yo'q | Nested validation, vaqtlari o'zaro zid kelmasin (7.3) |

Workshop, `sessions` va `tagIds` bitta transaction ichida saqlanadi
(8.2). Yangi workshop `DRAFT` bo'ladi, `slug` ni server `title` dan
yaratadi.

`UpdateWorkshopDto` (body): `CreateWorkshopDto` maydonlari, `sessions`
dan tashqari, hammasi optional.

-   `tagIds` yuborilsa, eski tag'lar ro'yxati to'liq almashtiriladi.
-   `capacity` faol enrollmentlar sonidan kam bo'lmasin (service'da
    tekshiriladi).
-   `status` bu yerda o'zgarmaydi: buning uchun `/publish` va `/cancel`
    bor. Sessionlar 7.3'dagi endpointlar orqali o'zgaradi.

`WorkshopQueryDto` (query, `PaginationQueryDto` + quyidagilar):

| Field | Type | Majburiy | Qoida |
|---|---|---|---|
| `search` | string | Yo'q | `title` va `description` bo'yicha qidiruv |
| `categoryId` | UUID | Yo'q | |
| `tagIds` | UUID[] | Yo'q | Vergul bilan: `?tagIds=id1,id2` |
| `minPrice` | number | Yo'q | `>= 0` |
| `maxPrice` | number | Yo'q | `>= 0`, `minPrice` dan kichik bo'lmasin |
| `minRating` | number | Yo'q | `1..5` |
| `hasAvailableSeats` | boolean | Yo'q | `true` bo'lsa, faqat bo'sh joyi borlar |
| `sortBy` | enum | Yo'q | `createdAt` / `price` / `title`, default `createdAt` |
| `sortOrder` | enum | Yo'q | `ASC` / `DESC`, default `DESC` |

`ManageWorkshopQueryDto` (query): `WorkshopQueryDto` + `status`
(`DRAFT` / `PUBLISHED` / `CANCELLED` / `COMPLETED`, optional). Faqat
instructor va admin ko'rinishlarida ishlatiladi. Public `/workshops`
`status` ni qabul qilmaydi.

Keyset pagination (8.6) uchun `page` o'rniga optional `cursor: string`
qabul qilinadi. Bunda response `{ items, nextCursor }` bo'ladi, oxirgi
sahifada `nextCursor` `null`.

Response:

-   `WorkshopListItemDto`: `id`, `title`, `slug`, `price`, `capacity`,
    `status`, `publishedAt`, `createdAt`, `instructor: UserSummaryDto`,
    `category: CategorySummaryDto`, `tags: TagSummaryDto[]`
-   `WorkshopDetailDto`: `WorkshopListItemDto` + `description`,
    `updatedAt`, `availableSeats`, `averageRating` (review bo'lmasa
    `null`), `sessions: SessionResponseDto[]`

PostgreSQL `numeric` qiymati driver'dan string bo'lib keladi. `price`
response'da number bo'lishi uchun uni mapping paytida o'giring.

### 7.3. Sessions

| Method | Endpoint | Ruxsat | Vazifa | Request DTO | Response DTO |
|---|---|---|---|---|---|
| POST | `/workshops/:workshopId/sessions` | Owner Instructor | Session yaratish | `CreateSessionDto` | `201` `SessionResponseDto` |
| GET | `/workshops/:workshopId/sessions` | Ruxsatga qarab | Sessionlar | — | `200` `SessionResponseDto[]` |
| PATCH | `/sessions/:id` | Owner Instructor | Session yangilash | `UpdateSessionDto` | `200` `SessionResponseDto` |
| DELETE | `/sessions/:id` | Owner Instructor | Session o'chirish | — | `204` — |

`CreateSessionDto` (body):

| Field | Type | Majburiy | Qoida |
|---|---|---|---|
| `title` | string | Ha | trim, 3--200 belgi |
| `description` | string \| null | Yo'q | |
| `startAt` | ISO datetime | Ha | |
| `endAt` | ISO datetime | Ha | `startAt` dan keyin |
| `location` | string | Ha | trim, bo'sh bo'lmasin |

`UpdateSessionDto` (body): `CreateSessionDto` ning barcha maydonlari
optional. Faqat `startAt` yoki faqat `endAt` yuborilsa, u DB'dagi
ikkinchi qiymat bilan solishtiriladi. Workshop ichidagi vaqt zidligi
service'da tekshiriladi.

Response:

-   `SessionResponseDto`: `id`, `workshopId`, `title`, `description`,
    `startAt`, `endAt`, `location`, `createdAt`

### 7.4. Enrollments

| Method | Endpoint | Ruxsat | Vazifa | Request DTO | Response DTO |
|---|---|---|---|---|---|
| POST | `/workshops/:workshopId/enrollments` | Student | Enroll | — | `201` `EnrollmentResponseDto` |
| GET | `/users/me/enrollments` | Student | O'z enrollmentlari | `EnrollmentQueryDto` | `200` `PaginatedDto<EnrollmentResponseDto>` |
| GET | `/workshops/:workshopId/enrollments` | Owner Instructor/Admin | Workshop enrollmentlari | `EnrollmentQueryDto` | `200` `PaginatedDto<EnrollmentResponseDto>` |
| PATCH | `/enrollments/:id/cancel` | Enrollment owner | Cancel | — | `200` `EnrollmentResponseDto` |
| GET | `/enrollments/:id` | Owner/Instructor/Admin | Enrollment detail | — | `200` `EnrollmentResponseDto` |

Enroll va cancel uchun body kerak emas: workshop yoki enrollment
path'dan, student esa token'dan olinadi.

`EnrollmentQueryDto` (query, `PaginationQueryDto` + quyidagi):

| Field | Type | Majburiy | Qoida |
|---|---|---|---|
| `status` | enum | Yo'q | `PENDING` / `CONFIRMED` / `CANCELLED` / `COMPLETED` |

Response:

-   `EnrollmentResponseDto`: `id`, `status`, `enrolledAt`,
    `cancelledAt` (nullable), `student: UserSummaryDto`,
    `workshop: WorkshopSummaryDto`

### 7.5. Attendance

| Method | Endpoint | Ruxsat | Vazifa | Request DTO | Response DTO |
|---|---|---|---|---|---|
| PUT | `/sessions/:sessionId/attendance/:enrollmentId` | Owner Instructor | Attendance yaratish/yangilash | `MarkAttendanceDto` | `200` `AttendanceResponseDto` |
| GET | `/enrollments/:id/attendance` | Student owner/Instructor/Admin | Attendance tarixi | — | `200` `AttendanceResponseDto[]` |

`MarkAttendanceDto` (body):

| Field | Type | Majburiy | Qoida |
|---|---|---|---|
| `status` | enum | Ha | `PRESENT` / `ABSENT` / `LATE` / `EXCUSED` |

`sessionId` va `enrollmentId` path'dan olinadi. Ularning bir xil
Workshop'ga tegishli ekani service'da tekshiriladi.

Response:

-   `AttendanceResponseDto`: `id`, `enrollmentId`, `sessionId`,
    `status`, `markedAt`, `markedById` (nullable)

### 7.6. Reviews

| Method | Endpoint | Ruxsat | Vazifa | Request DTO | Response DTO |
|---|---|---|---|---|---|
| POST | `/workshops/:workshopId/reviews` | Eligible Student | Review yozish | `CreateReviewDto` | `201` `ReviewResponseDto` |
| GET | `/workshops/:workshopId/reviews` | Public | Reviewlar | `PaginationQueryDto` | `200` `PaginatedDto<ReviewResponseDto>` |
| PATCH | `/reviews/:id` | Review owner | Review yangilash | `UpdateReviewDto` | `200` `ReviewResponseDto` |
| DELETE | `/reviews/:id` | Review owner/Admin | Review o'chirish | — | `204` — |

`CreateReviewDto` (body):

| Field | Type | Majburiy | Qoida |
|---|---|---|---|
| `rating` | int | Ha | `1..5` |
| `comment` | string \| null | Yo'q | trim, ko'pi bilan 2000 belgi |

`UpdateReviewDto` (body): `rating` va `comment`, ikkalasi ham optional.

Response:

-   `ReviewResponseDto`: `id`, `workshopId`, `rating`, `comment`
    (nullable), `student: UserSummaryDto`, `createdAt`, `updatedAt`

### 7.7. Admin

Barcha endpointlar faqat `ADMIN` uchun.

| Method | Endpoint | Vazifa | Request DTO | Response DTO |
|---|---|---|---|---|
| GET | `/admin/users` | Foydalanuvchilar | `UserQueryDto` | `200` `PaginatedDto<UserResponseDto>` |
| PATCH | `/admin/users/:id/status` | User'ni bloklash/faollashtirish | `UpdateUserStatusDto` | `200` `UserResponseDto` |
| GET | `/admin/audit-logs` | Audit log | `AuditLogQueryDto` | `200` `PaginatedDto<AuditLogResponseDto>` |
| GET | `/admin/workshops` | Barcha workshoplar | `ManageWorkshopQueryDto` (7.2) | `200` `PaginatedDto<WorkshopListItemDto>` |
| POST | `/admin/workshops/:id/cancel` | Workshopni bekor qilish | — | `200` `WorkshopDetailDto` |

`UserQueryDto` (query, `PaginationQueryDto` + quyidagilar):

| Field | Type | Majburiy | Qoida |
|---|---|---|---|
| `search` | string | Yo'q | `fullName` va `email` bo'yicha qidiruv |
| `role` | enum | Yo'q | `STUDENT` / `INSTRUCTOR` / `ADMIN` |
| `status` | enum | Yo'q | `ACTIVE` / `BLOCKED` |

`UpdateUserStatusDto` (body):

| Field | Type | Majburiy | Qoida |
|---|---|---|---|
| `status` | enum | Ha | `ACTIVE` / `BLOCKED` |

`AuditLogQueryDto` (query, `PaginationQueryDto` + quyidagilar):

| Field | Type | Majburiy | Qoida |
|---|---|---|---|
| `actorId` | UUID | Yo'q | |
| `action` | string | Yo'q | |
| `entityType` | string | Yo'q | |
| `entityId` | UUID | Yo'q | |

Response:

-   `AuditLogResponseDto`: `id`, `actorId` (nullable), `action`,
    `entityType`, `entityId`, `metadata`, `createdAt`

### 7.8. Dashboard

Bu endpointlarda request DTO yo'q: ma'lumot joriy user yoki path'dagi
`:id` bo'yicha hisoblanadi.

| Method | Endpoint | Ruxsat | Response DTO |
|---|---|---|---|
| GET | `/instructor/dashboard/overview` | Instructor | `200` `InstructorOverviewDto` |
| GET | `/instructor/dashboard/workshops/:id/stats` | Owner Instructor | `200` `WorkshopStatsDto` |
| GET | `/student/dashboard/overview` | Student | `200` `StudentOverviewDto` |
| GET | `/admin/dashboard/overview` | Admin | `200` `AdminOverviewDto` |

Response (ko'rsatkichlar tavsiya sifatida berilgan):

-   `InstructorOverviewDto`: `totalWorkshops`, `publishedWorkshops`,
    `activeEnrollments`, `averageRating` (nullable)
-   `WorkshopStatsDto`: `workshopId`, `capacity`, `activeEnrollments`,
    `cancelledEnrollments`, `availableSeats`, `attendanceRate`
    (nullable), `averageRating` (nullable), `reviewCount`
-   `StudentOverviewDto`: `activeEnrollments`, `completedWorkshops`,
    `upcomingSessions: SessionResponseDto[]`
-   `AdminOverviewDto`: `totalUsers`, `blockedUsers`, `totalWorkshops`,
    `publishedWorkshops`, `activeEnrollments`

------------------------------------------------------------------------

## 8. Biznes qoidalari va murakkab vazifalar

### 8.1. Enrollment capacity race condition

Workshop capacity = 10 bo'lsin. Bir vaqtning o'zida 5 ta request
kelganda, oxirgi bo'sh joy uchun bir nechta student muvaffaqiyatli
enroll bo'lib ketmasligi kerak.

Talablar: 1. Enrollment yaratish transaction ichida bajarilsin. 2.
Workshop row'ini pessimistic lock (`SELECT ... FOR UPDATE`) bilan
qulflash strategiyasini o'rganing. 3. Capacity va mavjud faol
enrollmentlar sonini tekshiring. 4. Enrollment yozuvini yarating. 5.
Unique constraint bilan duplicate enrollment'ni DB darajasida ham
to'xtating. 6. Parallel integration test yozing.

Faqat `count()` qilib, undan keyin `save()` qilish yetarli emas:
parallel requestlar bir xil count qiymatini ko'rishi mumkin.

### 8.2. Transaction

Workshop yaratish jarayonida: - Workshop yaratiladi. - Sessionlar
yaratiladi. - Tag'lar biriktiriladi. - Audit log yoziladi.

Agar shu jarayonning bir qismi xato qilsa, butun transaction rollback
bo'lishi kerak.

### 8.3. N+1 muammosi

Masalan, 20 ta workshop olib, har biri uchun alohida query bilan
Instructor va Category olish N+1 muammosiga olib kelishi mumkin.

Vazifa: - Avval muammoli query'ni yozing. - SQL log orqali query sonini
o'lchang. - `leftJoinAndSelect`, `innerJoinAndSelect` yoki kerakli
relation loading usulini qo'llang. - Keraksiz katta relation'larni
birdaniga yuklamang. - Pagination bilan ishlashni tekshiring.

### 8.4. QueryBuilder

Quyidagi filterlarni birgalikda ishlating: - title/description bo'yicha
search - category - bir nechta tag - narx oralig'i - minimum rating -
faqat bo'sh joyi bor workshoplar - sort va pagination

QueryBuilder'ni faqat query murakkablashganda ishlating. Oddiy primary
key lookup uchun `findOneBy` yetarli bo'lishi mumkin.

### 8.5. Database constraints va indexes

Kamida quyidagilarni ko'rib chiqing: - Unique: `User.email` - Unique:
`Workshop.slug` - Unique: `Enrollment(studentId, workshopId)` (tanlangan
tarix strategiyasiga mos) - Unique:
`Attendance(enrollmentId, sessionId)` - Unique:
`Review(studentId, workshopId)` - Check: `Workshop.price >= 0` - Check:
`Workshop.capacity > 0` - Check: `Review.rating BETWEEN 1 AND 5` -
Check: `Session.endAt > Session.startAt`

Index nomzodlari: - `Workshop.status` - `Workshop.categoryId` -
`Workshop.instructorId` - `Workshop.createdAt` -
`Enrollment.workshopId` - `Enrollment.studentId` -
`Session.workshopId` - `Attendance.sessionId`

Indexlarni ko'r-ko'rona qo'shmang. Query pattern va `EXPLAIN ANALYZE`
natijalariga asoslaning.

### 8.6. Pagination

Ikki usulni amalga oshiring: 1. Offset pagination (`page`, `limit`) 2.
Keyset/cursor pagination (masalan `createdAt` + `id`)

Ularning farqi, katta jadvalda ishlashi va barqaror sort talablarini
README'da tushuntiring.

------------------------------------------------------------------------

## 9. NestJS arxitekturasi

Tavsiya etiladigan modul tuzilmasi:

``` text
src/
  main.ts
  app.module.ts

  common/
    decorators/
      current-user.decorator.ts
      roles.decorator.ts
    guards/
      jwt-auth.guard.ts
      roles.guard.ts
    filters/
      http-exception.filter.ts
    interceptors/
      logging.interceptor.ts
    pipes/
    enums/
    utils/

  config/
    configuration.ts
    validation.ts

  database/
    data-source.ts
    migrations/

  auth/
    auth.module.ts
    auth.controller.ts
    auth.service.ts
    strategies/
    guards/
    dto/

  users/
    users.module.ts
    users.controller.ts
    users.service.ts
    entities/
    dto/

  workshops/
    workshops.module.ts
    workshops.controller.ts
    workshops.service.ts
    entities/
    dto/

  categories/
  tags/
  sessions/
  enrollments/
  attendance/
  reviews/
  waitlist/
  notifications/
  audit-logs/

  jobs/
  events/
  health/
```

Modullarni boshidan ortiqcha mayda bo'laklarga ajratmang. Har bir
modulning mas'uliyati aniq bo'lsin.

### 9.1. DTO va validation

-   Create va Update DTO'larni ajrating.
-   Update DTO'da barcha fieldlar optional bo'lishi mumkin, lekin biznes
    qoidalarini service'da tekshiring.
-   `whitelist`, `forbidNonWhitelisted`, `transform` kabi global
    validation sozlamalarini ko'rib chiqing.
-   Entity'ni to'g'ridan-to'g'ri request body sifatida qabul qilmang.
-   Response uchun kerak bo'lsa alohida serializer/DTO ishlating.

### 9.2. Guards va RBAC

Quyidagilarni amalga oshiring: - JWT authentication guard - Roles
decorator - Roles guard - `@CurrentUser()` decorator

Role tekshiruvi bilan birga ownership tekshiruvini ham bajaring.
Masalan, Instructor roli borligi uning boshqa Instructor workshopini
o'zgartira olishini anglatmaydi.

### 9.3. Exception handling

-   `BadRequestException`
-   `UnauthorizedException`
-   `ForbiddenException`
-   `NotFoundException`
-   `ConflictException`
-   Global exception filter (zarur bo'lsa)

Client'ga database stack trace yoki maxfiy ichki xatolarni qaytarmang.

------------------------------------------------------------------------

## 10. Advanced backend topics

Quyidagilarni asosiy modul ishlagandan keyin qo'shing.

### 10.1. Events

Masalan, `EnrollmentCreatedEvent`: - Enrollment yaratiladi. - Event emit
qilinadi. - Notification yaratish yoki email yuborish alohida
listener'da bajariladi.

Muhim: transaction commit bo'lishidan oldin tashqi side effect bajarib
yubormaslik strategiyasini ko'rib chiqing.

### 10.2. BullMQ va background jobs

Vazifalar: - Workshop boshlanishidan oldin reminder yuborish. -
Enrollment confirmation notification. - Katta statistik hisob-kitoblarni
background job'ga chiqarish. - Retry va failed job handling.

### 10.3. Redis caching

-   Public workshop list/detail uchun cache.
-   Workshop yangilanganda tegishli cache key'larni invalidation qilish.
-   Cache'dagi eski ma'lumotlar muammosini tahlil qilish.
-   Har bir endpointni cache qilmang; cache foyda beradigan query'larni
    tanlang.

### 10.4. Idempotency

Enrollment yoki boshqa muhim POST endpointlarida client retry sababli
duplicate amal yuz bermasligi uchun idempotency key strategiyasini
loyihalang.

### 10.5. Rate limiting

-   Login endpoint'ini brute-force urinishlardan himoyalash.
-   Public search endpoint'lariga limit qo'yish.
-   User va IP bo'yicha limit strategiyasini ko'rib chiqish.

### 10.6. WebSocket yoki SSE

Notification'larni real-time ko'rsatish uchun WebSocket yoki SSE'dan
birini tanlang. Nima sababdan tanlaganingizni izohlang.

### 10.7. Health checks va logging

-   Liveness endpoint
-   Readiness endpoint
-   Database connection health
-   Redis health (qo'shilgan bo'lsa)
-   Structured logs
-   Request ID / correlation ID
-   Muhim biznes amallari uchun audit log

------------------------------------------------------------------------

## 11. Testing talablari

Testlar faqat service method'larini mock qilish bilan cheklanmasin.
Muhim biznes qoidalari real PostgreSQL test database'da integration test
bilan tekshirilsin.

### 11.1. Unit tests

-   Workshop service validation
-   Enrollment service biznes qoidalari
-   Ownership checks
-   Review eligibility
-   Token rotation logic

### 11.2. Integration tests

-   Register/login/refresh/logout
-   Workshop create/publish
-   Enrollment capacity
-   Duplicate enrollment
-   Attendance validation
-   Review eligibility
-   Transaction rollback
-   Soft delete behavior

### 11.3. E2E tests

Kamida quyidagi flow'ni test qiling:

1.  Student register/login.
2.  Instructor register/login (test setup orqali role berish mumkin).
3.  Instructor workshop yaratadi.
4.  Instructor session yaratadi.
5.  Instructor workshopni publish qiladi.
6.  Student workshopni ko'radi.
7.  Student enroll qiladi.
8.  Instructor attendance belgilaydi.
9.  Student review qoldiradi (talablar bajarilganda).

### 11.4. Concurrency test

Capacity 1 bo'lgan workshop yarating. Bir vaqtda bir nechta student
enroll qilishga urinsin. Natijada faqat bitta faol enrollment
muvaffaqiyatli bo'lishi kerak.

Testlar bir-biriga xalaqit bermasligi uchun alohida test database va
toza setup/teardown ishlating.

------------------------------------------------------------------------

## 12. Migrations va database boshqaruvi

-   Production'da `synchronize: false`.
-   Schema o'zgarishlari migration orqali kiritilsin.
-   Migration generate/run/revert jarayonlarini bilishingiz kerak.
-   Constraint va indexlar migration'da yaratilishi kerak.
-   Seed script orqali test uchun role/category/tag ma'lumotlari
    yarating.
-   Migration'larni production ma'lumotlarini yo'qotmaydigan qilib
    yozing.
-   `dropSchema` yoki destructive migration'larni production config'da
    ishlatmang.

------------------------------------------------------------------------

## 13. Security checklist

-   [ ] Password hash ishlatilgan.
-   [ ] JWT secret environment variable'da.
-   [ ] Refresh token hash holida saqlanadi.
-   [ ] Refresh token rotation bor.
-   [ ] Role va ownership tekshiruvlari bor.
-   [ ] DTO validation global yoqilgan.
-   [ ] Entity/passwordHash API'dan chiqmaydi.
-   [ ] SQL injection'dan himoya: parametrli query.
-   [ ] Rate limiting mavjud.
-   [ ] CORS aniq originlar bilan sozlangan.
-   [ ] Production'da stack trace client'ga qaytmaydi.
-   [ ] Secret va tokenlar log qilinmaydi.
-   [ ] Block qilingan user requestlari rad etiladi.
-   [ ] Public endpointlar faqat kerakli ma'lumotni chiqaradi.

------------------------------------------------------------------------

## 14. Bosqichlar va milestone'lar

Loyihani quyidagi tartibda bajaring. Har bir bosqich tugagach test va
qisqa texnik izoh yozing.

### Milestone 1 --- Database design

-   ER diagram tayyorlash.
-   Entity fieldlarini aniqlash.
-   Relation va cardinality'larni belgilash.
-   Unique/check constraints rejalashtirish.
-   Index nomzodlarini yozish.
-   TypeORM entity'larini yaratish.
-   Migration yaratish va ishga tushirish.

**Natija:** database schema migration orqali yaratiladi.

### Milestone 2 --- Core modules

-   ConfigModule
-   Database config
-   Users
-   Categories
-   Tags
-   Workshops
-   Sessions
-   DTO validation
-   CRUD va ownership

**Natija:** Instructor workshop yaratishi va publish qilishi mumkin.

### Milestone 3 --- Authentication and authorization

-   Register/login
-   Password hashing
-   JWT strategy
-   Refresh token rotation
-   Logout
-   Roles decorator/guard
-   CurrentUser decorator
-   Ownership checks

**Natija:** endpointlar role va ownership bo'yicha himoyalangan.

### Milestone 4 --- Enrollment business logic

-   Enrollment create/cancel/list
-   Capacity validation
-   Transaction
-   Pessimistic locking
-   Unique constraints
-   Concurrency tests

**Natija:** capacity hech qachon oshib ketmaydi.

### Milestone 5 --- Attendance and reviews

-   Attendance create/update
-   Enrollment-session consistency
-   Review eligibility
-   Unique review
-   Instructor permissions

**Natija:** workshop qatnashuvi va feedback ishlaydi.

### Milestone 6 --- Query optimization

-   Advanced QueryBuilder filters
-   N+1 aniqlash va tuzatish
-   Indexes
-   EXPLAIN ANALYZE
-   Offset va keyset pagination

**Natija:** query'lar o'lchanadi va optimallashtiriladi.

### Milestone 7 --- Advanced backend

-   Events
-   Notifications
-   BullMQ
-   Redis cache
-   Rate limiting
-   Idempotency
-   Audit logs
-   WebSocket/SSE
-   Health checks

**Natija:** production'ga yaqin backend arxitekturasi.

### Milestone 8 --- QA and production readiness

-   Unit/integration/e2e tests
-   Docker Compose
-   Environment validation
-   Logging
-   Swagger
-   Security checklist
-   README
-   Deployment instructions

**Natija:** loyiha boshqa developer tomonidan ishga tushirilishi va
tekshirilishi mumkin.

------------------------------------------------------------------------

## 15. Claude uchun QA prompt

Loyiha tugagach, quyidagi promptni Claude'ga bering. Claude'dan faqat
kodni ko'zdan kechirish emas, loyihani ishga tushirib, test qilishni
talab qiling.

``` text
You are a senior NestJS backend engineer and QA engineer.

Your task is to independently audit and test this SkillForge backend project against the project specification.

IMPORTANT RULES:
1. Do not modify source code before producing the initial audit report.
2. Do not assume that an endpoint works because its code looks correct.
3. Run the project and execute real tests wherever possible.
4. Use a separate test database. Never run destructive commands against development or production databases.
5. Inspect migrations, entity relations, database constraints, authorization, and transaction behavior.
6. Report missing tests and unverified behavior explicitly.
7. Do not silently skip failing tests.

AUDIT AREAS:

A. Architecture
- NestJS module boundaries
- Dependency injection
- Circular dependencies
- Separation of controller, service, repository/data access
- DTO and entity separation
- Configuration and environment validation

B. Database design
- Correct PK/FK definitions
- Relation ownership
- OneToMany/ManyToOne consistency
- ManyToMany JoinTable placement
- Explicit junction entities
- Unique and check constraints
- Indexes
- Nullable fields
- Delete behavior
- Migration correctness and reversibility

C. Business logic
- Workshop publishing rules
- Instructor ownership
- Enrollment capacity
- Duplicate enrollment prevention
- Cancellation behavior
- Waitlist behavior, if implemented
- Attendance consistency
- Review eligibility
- Role restrictions

D. Concurrency and transactions
- Parallel enrollment requests
- Capacity race conditions
- Transaction rollback
- Locking strategy
- Duplicate requests and idempotency

E. Performance
- N+1 queries
- Excessive relation loading
- Pagination correctness
- QueryBuilder filter correctness
- Index usage
- EXPLAIN ANALYZE where practical

F. Security
- Password hashing
- JWT validation
- Refresh token storage and rotation
- Token revocation
- RBAC
- Resource ownership
- Input validation
- SQL injection risks
- Rate limiting
- Sensitive data exposure
- Logging of secrets/tokens

G. Testing
- Unit tests
- Integration tests
- E2E tests
- Negative cases
- Concurrency tests
- Test isolation and cleanup

H. Production readiness
- Docker setup
- Environment variables
- Logging
- Health checks
- Swagger
- Error handling
- Graceful shutdown

EXECUTION:
1. Inspect the repository structure.
2. Read the README and project configuration.
3. Inspect migrations and entities.
4. Identify safe test commands and verify the configured database target.
5. Run lint/typecheck/tests/build.
6. Run integration/e2e tests if configured.
7. Add temporary test scripts only if needed, but do not modify application source before the initial report.
8. Test important business flows through HTTP requests.
9. Test capacity with concurrent requests if possible.
10. Record exact commands and outcomes.

REPORT FORMAT:

# SkillForge QA Report

## 1. Executive Summary
- Overall status: PASS / PASS WITH ISSUES / FAIL
- Critical findings count
- High findings count
- Medium findings count
- Low findings count

## 2. Test Execution
For each command:
- Command
- Result
- Relevant output
- What was not tested

## 3. Findings
For each finding:
- ID
- Severity: CRITICAL / HIGH / MEDIUM / LOW
- Category
- File and line
- Problem
- Reproduction steps
- Expected behavior
- Actual behavior
- Recommended fix

## 4. Business Flow Results
List each tested flow and whether it passed.

## 5. Database and Migration Review
Explain relation, constraint, index, and migration issues.

## 6. Security Review
List confirmed vulnerabilities and unverified areas.

## 7. Performance Review
Report N+1 issues, expensive queries, and index observations.

## 8. Missing Tests
List high-value tests that should be added.

## 9. Final Verdict
State whether the project is ready for:
- Local development
- Staging
- Production

Be evidence-based. Do not mark an area as passed if it was not actually tested.
```

------------------------------------------------------------------------

## 16. Yakuniy topshirish talablari

Git repository quyidagilarni o'z ichiga olsin:

-   [ ] To'liq source code
-   [ ] `.env.example` (real secretlarsiz)
-   [ ] Docker Compose
-   [ ] TypeORM migrations
-   [ ] Seed script
-   [ ] Swagger/OpenAPI
-   [ ] Unit tests
-   [ ] Integration tests
-   [ ] E2E tests
-   [ ] README
-   [ ] ER diagram
-   [ ] Architecture qarorlari yozilgan qisqa hujjat
-   [ ] QA report

### README'da javob berilishi kerak bo'lgan savollar

1.  Nega Enrollment alohida entity?
2.  Nega Workshop--Tag Many-to-Many?
3.  Qaysi relation owning side va nima uchun?
4.  `cascade` va `onDelete: CASCADE` farqi nima?
5.  Capacity race condition qanday hal qilindi?
6.  Qanday qilib N+1 muammosi aniqlandi?
7.  Qaysi indexlar qo'shildi va nima uchun?
8.  Offset va keyset pagination farqi nima?
9.  Refresh token rotation qanday ishlaydi?
10. Qaysi operatsiyalar transaction talab qiladi?
11. Qaysi amallar event/job orqali bajariladi?
12. Qaysi ma'lumotlar cache qilinadi va qachon invalidation bo'ladi?

------------------------------------------------------------------------

## 17. Ishlash qoidalari

-   Avval database design, keyin entity va migration.
-   Har bir entity'ni yaratishdan oldin uning vazifasini va
    relation'larini tushuntirib bera olishingiz kerak.
-   Har bir biznes qoida uchun kamida bitta positive va bitta negative
    test yozing.
-   `any` ishlatishni imkon qadar cheklang.
-   Controller ichiga biznes logika yozmang.
-   Har bir query'ni QueryBuilder bilan yozishga urinmang.
-   Har bir relation'ni `eager: true` qilmang.
-   `synchronize: true` ni production'da ishlatmang.
-   Faqat frontend validation'ga ishonmang.
-   Database constraint'larini service validation'ining o'rniga emas,
    qo'shimcha himoya sifatida ishlating.
-   Murakkablikni bosqichma-bosqich qo'shing. Avval core flow to'liq va
    to'g'ri ishlasin.

**Asosiy maqsad:** shunchaki endpointlar sonini ko'paytirish emas, balki
har bir qarorning sababini tushunib, ishonchli backend tizim yaratish.
