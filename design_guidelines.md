# Design Guidelines: ChatGPT-Style Chat Interface

## Design Approach
**System-Based with ChatGPT/Claude References**
Using a minimal, utility-focused approach inspired by ChatGPT and Claude interfaces. Prioritize clarity, readability, and efficient conversation flow with clean information hierarchy.

## Core Layout Structure

**Main Chat Interface:**
- Split layout: Narrow sidebar (16-20% width) + Main chat area (80-84%)
- Sidebar: Fixed, contains new chat button, chat history list, and settings access at bottom
- Chat area: Centered conversation column with max-width of 48rem for optimal readability
- Messages container: Scrollable with padding-bottom for input clearance

**Settings Panel:**
- Modal overlay or slide-in panel (400px width)
- Two-section layout: API provider selector at top, key input fields below
- Clear visual separation between OpenAI and Algion sections

## Typography System

**Hierarchy:**
- Chat messages: Base text at text-base (16px)
- User messages: Medium weight (font-medium)
- Assistant messages: Regular weight (font-normal)
- Settings headings: text-lg, font-semibold
- Input placeholder: text-sm, reduced opacity
- Timestamps/metadata: text-xs

**Font Stack:**
Use Inter or System UI fonts via Google Fonts for crisp, professional readability

## Spacing Primitives
**Consistent spacing using Tailwind units: 2, 4, 6, 8, 12, 16**
- Message bubbles: p-4 to p-6
- Section gaps: space-y-4 to space-y-6
- Sidebar items: p-3
- Modal/panel padding: p-6 to p-8
- Container margins: mx-auto with horizontal padding px-4

## Component Library

**Message Components:**
- User message: Right-aligned, distinct background, rounded corners (rounded-2xl)
- Assistant message: Left-aligned, alternative background treatment, rounded corners
- Message avatar: 32px circle, initials or icon
- Timestamp: Small text below message, subtle styling
- Typing indicator: Three animated dots in assistant message style

**Input Area:**
- Fixed bottom position with backdrop blur
- Textarea with auto-resize (max 5-6 lines)
- Send button: Icon-only, positioned at bottom-right of textarea
- Border: Subtle, rounded-2xl
- Container padding: p-4 with bottom safe area

**Sidebar Components:**
- New Chat button: Full-width, prominent, icon + text, rounded-lg, p-3
- Chat history items: Clickable list, truncated titles, hover state, p-3, rounded-lg
- Settings button: Icon + text, positioned at sidebar bottom, p-3

**Settings Panel:**
- API Provider Toggle: Radio buttons or segmented control, clear labels
- API Key inputs: Password-type fields with show/hide toggle, full-width
- Section cards: Bordered containers with p-6, rounded-xl, space-y-4
- Save/Cancel buttons: Standard button styling, right-aligned button group
- Active provider indicator: Visual badge or checkmark

**Navigation & Controls:**
- Icon library: Heroicons via CDN
- Button sizes: Standard 40px height, icon-only 36px square
- Focus states: Clear outline for keyboard navigation
- Loading states: Spinner for message generation, subtle pulse for typing

## Layout Specifications

**Desktop (lg: 1024px+):**
- Sidebar: Fixed 280px width
- Chat column: max-w-3xl (48rem) centered
- Settings modal: 480px width, centered overlay

**Tablet (md: 768px):**
- Collapsible sidebar with toggle button
- Chat column: max-w-2xl
- Settings: Full-width slide-in panel

**Mobile (base):**
- Hidden sidebar, accessible via menu button
- Chat column: Full width with px-4
- Settings: Full-screen overlay
- Input area: Fixed with safe-area-inset-bottom

## Key Interactions

**Message Flow:**
- Smooth scroll to latest message on new content
- Auto-focus input after sending
- Clear visual feedback during message generation
- Message fade-in animation (subtle, 200ms)

**Settings Management:**
- Persist selected API provider across sessions
- Secure storage indication for API keys
- Clear success/error feedback on save
- Validation for API key format

**Chat Management:**
- One-click new chat creation with confirmation if current chat has content
- Chat history with timestamps
- Clear current chat button with confirmation

## Accessibility
- Keyboard navigation for all interactions
- ARIA labels for icon-only buttons
- Focus management in modals
- Sufficient contrast ratios throughout
- Screen reader announcements for new messages

## No Images Required
This is a pure utility interface with no hero section or marketing imagery. Focus on clean, functional UI elements.