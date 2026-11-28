# REQUIREMENTS.md — Quotation Builder

## Problem
Writing client quotations manually by hand is slow, error-prone, and inconsistent for freelance developers. Freelancers struggle to calculate add-on caps, delivery timelines, and advance splits accurately while on mobile.

## Users
Solo freelance Android and web developers (specifically Tarun Suthar and similar Indian freelancers).
Today they manually craft quotes using text templates, spreadsheets, or chat messages.

## v0.1 Scope

Must-have features for the first release:

- Select from 4 base service tiers (Basic, Medium, Standard, Complete) with tiered feature inheritance.
- Select add-ons and unit extras with automatic pricing cap rule calculation and delivery day estimation.
- Instant client-side PDF export in INR currency with complete terms and payment milestone breakdown.

## Out of Scope

Explicitly excluded from v0.1:

- Server-side database, user authentication, or accounts.
- Online payment processing and automated invoicing or GST filing.
- Native mobile applications (iOS/Android native builds).

## Success Criteria

A freelancer can generate and download a professional branded PDF quote on phone or desktop in under 60 seconds.
All core calculation test cases (including capping rules and discount clamping) pass automated testing.

Time budget: 1 weekend.
