# KisanSetu

**KisanSetu** is a village-first rural agricultural information and alert platform built to connect farmers directly with verified government schemes, tools, training programs, and NGO collaborations—eliminating middlemen through transparent verification and village-targeted SMS alerts.

## Key Features

- **Role-Based Access & JWT Security:** Separate protected workspaces for Farmers (`/farmer`) and Administrators (`/admin`) backed by Spring Security and JWT authentication.
- **Village-Targeted Program Discovery:** Farmers only see verified, published schemes, tools, training workshops, and collaborations relevant to their registered village, with category filtering and official `.gov.in` source links.
- **Bilingual Hindi / English Interface:** Instant `EN | हिं` switcher in the navigation bar that automatically aligns with each farmer's saved language preference (`Hindi`, `English`, `Garhwali`, `Kumaoni`).
- **Admin Verification & Dispatch Pipeline:** Structured `DRAFT → VERIFIED → PUBLISHED` workflow preventing unverified notices from reaching farmers, paired with one-click village SMS broadcasts.
- **Fee & Middleman Reporting:** Farmers can report unauthorized fee demands or submit program feedback directly from any scheme card for admin review and resolution.
- **Farmer Profile Management:** Farmers can update contact details, email, and SMS language preferences from an inline profile drawer.

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS v4, React Router, Axios, Lucide React |
| **Backend** | Java, Spring Boot 4.1.1, Spring Security (JWT), Spring Data JPA / Hibernate |
| **Database** | PostgreSQL (`kisansetu`) |

## Architecture Overview

1. **Villages & Farmers:** Admins register villages (name, district, state, pincode); farmers self-register once with a 10-digit mobile number, village selection, and preferred SMS language.
2. **Verification Workflow:** Admins create programs in `DRAFT` state, verify official eligibility and source links (`VERIFIED`), and publish them (`PUBLISHED`) to the target village feed.
3. **SMS Alert Dispatch:** Publishing a program unlocks village-wide SMS dispatch (`POST /api/notifications/send-to-village/{id}`), logging delivery status in PostgreSQL and displaying alerts in each farmer's **SMS Alerts** inbox.

## Local Setup

### Prerequisites
- Java 21+ & Maven
- Node.js 18+ & npm
- PostgreSQL 15+

### 1. Database Setup
Create a PostgreSQL database named `kisansetu`:
```sql
CREATE DATABASE kisansetu;