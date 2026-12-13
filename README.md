# EventBooking

A full-stack event ticketing app. Organizers publish events, attendees book tickets and pay online with Stripe, and bookings are confirmed by a verified payment webhook.

## What it does

- Sign up and log in as an attendee or an organizer (httpOnly cookie sessions)
- Browse upcoming events; organizers create events
- Book tickets with overbooking protection: tickets are reserved in a single atomic database update
- Pay with Stripe Checkout; the booking is confirmed only when Stripe's signed webhook arrives
- Unpaid bookings expire after 10 minutes and their tickets are released automatically
- View your bookings and their status

## Tech stack

React, Vite, React Router, Axios · Node.js, Express · MongoDB, Mongoose · JWT, bcrypt · Stripe Checkout and webhooks
