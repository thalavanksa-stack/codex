# Gadget Repair Shop Management System

A multi-purpose, role-based application for managing sales, services, inventory, expenses, and reporting in a gadget repair shop.

## Design Philosophy
- **Font:** San Francisco (system font for a clean, modern look)
- **Style:** Minimal, aesthetic, card-based UI with soft shadows
- **Colors:** Clean whites with an accent color for actions
- **Layout:** Responsive sidebar navigation with clear visual hierarchy

## User Roles & Access

### Manager Dashboard
Full access to all features with the following tabs:

**Sales**
- Daily/weekly/monthly sales overview
- Create new sales transactions
- View all transaction history
- Product sales with quantity and pricing
- Revenue analytics and charts
- Export sales reports

**Services (Task Manager)**
- Add new service/repair entries
- Assign technicians to jobs
- View all service tickets by status
- Set service priorities (urgent, normal, low)
- Grant status-update permissions to technicians
- Service history and search

**Inventory**
- Product list with stock levels
- Add/edit/delete products
- Low stock alerts
- Categories management
- Supplier information
- Stock adjustment history

**Expenses**
- Track operational expenses
- Upload bills/receipts
- Category-based summaries

### Technician Dashboard
Focused view with status-based tabs:
- **New:** Freshly assigned tasks awaiting start
- **Current:** Work in progress
- **Waiting for Spare:** Paused — parts needed
- **Completed:** Finished work ready for pickup
- **Return:** Customer returns/rework needed

Features:
- Quick status update buttons
- Edit service details
- Add notes/comments to jobs
- View customer contact info
- Mark parts used from inventory

### Customer Portal
Self-service access for customers:
- Track service by unique work code
- Browse product catalog
- Submit enquiry forms
- View service history (for registered customers)

### Partner Dashboard
Business reporting and visibility:
- Sales reports and summaries
- Service completion reports
- Commission tracking (if applicable)
- Limited read-only access to relevant data

## Authentication System
- Secure login page with role selection
- Email/password authentication
- Role-based route protection
- Session management

## Core Features
| Feature | Description |
| --- | --- |
| Unique Work Codes | Auto-generated service IDs for tracking |
| Status Workflow | New → Current → Waiting/Completed/Return |
| Permission System | Manager controls who can update what |
| Search & Filters | Find services by code, customer, date, status |
| Product Management | Add, edit, categorize products |
| Service Entry Form | Device info, issue description, customer details |

## Advanced Features
- Dashboard analytics with charts
- Priority tags for urgent repairs
- Notes & history for full audit trails
- Quick actions for one-click status updates
- Responsive design (tablet/desktop)
- Toast notifications for feedback

## Key Pages
- Login Page — role-based sign-in
- Manager Dashboard — sales/services/inventory/expense
- Technician Dashboard — status-based task view
- Customer Portal — track & enquire
- Partner Reports — sales & service summaries
- Add Product — product creation form
- Add Service — new repair entry form
- Service Detail — full job information & status updates
- Expense Detail — full expense record, attachments, and approvals

## Backend Requirements (Supabase)
- User authentication with roles
- Database for products, services, customers
- Real-time status updates
- Secure data storage

## Implementation Phases
1. Authentication & role-based routing
2. Manager dashboard with sales/services/inventory/expense tabs
3. Technician task management
4. Customer portal
5. Partner reporting

## Backend Plan (Production-Ready)

### Tech Stack
- **Backend Runtime:** Node.js
- **Framework:** Express.js
- **Database:** PostgreSQL (via Supabase)
- **Auth:** Supabase Auth (Email/Password)
- **Realtime:** Supabase Realtime (job status updates)
- **Storage:** Supabase Storage (images, invoices, bills)
- **API Style:** REST
- **Hosting:** Lovable Cloud / Supabase

### Authentication & Authorization
- Roles: Manager, Technician, Partner, Customer
- Role-based route protection
- Row-level security (Supabase RLS)
- Manager approval for discounts, refunds, job deletion
- Full audit logging for sensitive actions

### Core Modules

**Customer Management**
- Customer table with name, phone/WhatsApp, email, notes, created date
- Full service history
- Repeat customer tracking
- Optional blacklist flag

**Service / Repair Management**
- Unique work code
- Device type/model, IMEI/serial
- Issue description & device condition checklist
- Priority (Urgent/Normal/Low)
- Assigned technician & status workflow
- Estimated/final cost, warranty, timestamps
- Notes, photos, full job history, SLA tracking

**Technician Module**
- View assigned jobs only
- Update job status
- Add repair notes
- Mark parts used
- View customer contact info
- Performance tracking & optional commissions

**Inventory & Spare Parts**
- Product/spare table with supplier and pricing
- Auto stock deduction on usage
- Manual stock adjustment
- Low stock alerts
- Dead stock & fast-moving reports
- Faulty/returned spare tracking

**Sales & Billing**
- Sales table with optional linked service ID
- Product list, quantity, pricing, tax/VAT
- Payment status & methods
- Partial payments and balance tracking
- Refund handling & invoice generation (PDF)

**Expense Management**
- Expense table with category, amount, date, notes
- Bill attachment (image/PDF)
- Monthly and category-wise summaries
- Profit & loss reporting

**Reports & Analytics**
- Daily/monthly revenue
- Profit vs expense
- Technician performance
- Common repair types
- Repeat customer rate

**Notifications**
- Job received/completed/awaiting parts
- Low stock alerts
- In-app notifications (email/WhatsApp/SMS later)

**Audit & Logs**
- Audit log table with user/action/record/timestamp
- Dispute resolution, security monitoring, compliance

**System Settings**
- Shop profile (logo, address, VAT)
- Default warranty period
- Tax percentage
- Workflow customization
- Daily automated backups
- CSV export for all tables

### Customer Portal
- Track repair via work code
- View job status and notes
- Download invoice
- View repair history
- Submit enquiries
- Rate service

### Mobile-First Considerations
- Large action buttons
- Fast technician dashboard
- QR code work-code lookup
- Offline-friendly cached views
- Camera uploads

### Implementation Phases (Backend)
1. Authentication & roles, schema, RLS
2. Manager dashboard data modules
3. Technician workflow
4. Sales, payments & expenses
5. Customer portal & notifications
6. Reports, analytics, backups

## Final Outcome
A scalable repair shop system suitable for single shops with future multi-branch expansion.
