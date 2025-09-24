# Farm Sentinel - Broken Data Flow Report

This report identifies all frontend components in the Farm Sentinel codebase that are currently using mock (dummy) data instead of calling live Firebase backend services (Firestore and Cloud Functions).

Connecting these components to Firebase is the next step to making the application fully functional and data-driven.

---

## 1. Dashboard Components

### 1.1. Health Cards
-   **File:** `src/components/dashboard/health-cards.tsx`
-   **Current Behavior:** Uses `mockNodes` to display statistics about the total, active, offline, and low-battery nodes.
-   **Required Fix:**
    -   Fetch node data from the `farms/{farmId}/nodes` Firestore collection.
    -   Calculate the statistics based on the live data from the query.

### 1.2. Recent Alerts
-   **File:** `src/components/dashboard/recent-alerts.tsx`
-   **Current Behavior:** Displays the 5 most recent alerts from `mockAlerts`.
-   **Required Fix:**
    -   Query the `farms/{farmId}/alerts` Firestore collection.
    -   Order the results by the `timestamp` field in descending order and limit the query to 5 results.

---

## 2. Activity & Environment Page Components

### 2.1. Bird Detection Frequency Chart
-   **File:** `src/components/activity/bird-detection-frequency-chart.tsx`
-   **Current Behavior:** Uses `mockDetectionFrequency` to render the chart.
-   **Required Fix:**
    -   This data is derived from the `alerts` collection.
    -   A Firestore query or a Cloud Function is needed to aggregate alert counts over the last 24 hours, grouped by the hour.

### 2.2. Node Activation Chart
-   **File:** `src/components/activity/node-activation-chart.tsx`
-   **Current Behavior:** Uses `mockNodeActivations` to show how many times each node was activated.
-   **Required Fix:**
    -   This data is derived from the `logs` collection with an `eventType` of `'alert'` or `'connection'`.
    -   A backend process (likely a Cloud Function) is required to aggregate this data for charting.

---

## 3. Node Management Page

-   **File:** `src/components/nodes/nodes-table.tsx`
-   **Current Behavior:**
    -   Displays the status of a single, hardcoded node from `mockNodes`.
    -   The "Ping Node", "Intervene", and "Remove Node" actions display a toast notification but do not communicate with the backend.
-   **Required Fix:**
    -   Fetch all nodes for the user's farm from the `farms/{farmId}/nodes` Firestore collection.
    -   Implement the "Ping Node" and "Intervene" actions by calling the `sendNodeCommand` Firebase Callable Function.
    -   Implement the "Remove Node" action by calling the `removeNode` Firebase Callable Function.

---

## 4. Alerts Page

-   **File:** `src/components/alerts/alerts-table.tsx`
-   **Current Behavior:** Displays a filterable list of alerts from the `mockAlerts` array.
-   **Required Fix:**
    -   Query the `farms/{farmId}/alerts` Firestore collection to get live alert data.
    -   Apply the user's filters (by node, severity, and date) to the Firestore query.

---

## 5. Logs Page

-   **File:** `src/components/logs/logs-table.tsx`
-   **Current Behavior:** Displays a filterable list of system and node events from the `mockLogs` array.
-   **Required Fix:**
    -   Query the `farms/{farmId}/logs` Firestore collection to get live log data.
    -   Apply the user's filters (by node, event type, and date) to the Firestore query.

---

## 6. User and Farm Management (Admin)

### 6.1. Users Table
-   **File:** `src/components/admin/users-table.tsx`
-   **Current Behavior:** Manages a list of users from the `mockUsers` array stored in component state.
-   **Required Fix:**
    -   Fetch all users from the `users` Firestore collection.
    -   Implement the "Add User", "Edit Personal Details", and "Delete User" actions to create, update, and delete documents in the `users` collection.

### 6.2. Edit User Farm Form
-   **File:** `src/components/admin/edit-user-farm-form.tsx`
-   **Current Behavior:** Loads initial data from `mockUsers` and simulates saving the data.
-   **Required Fix:**
    -   Fetch the specific farm details from the `farms` Firestore collection based on the user's assigned `farmId`.
    -   On save, update the corresponding farm document in Firestore.
