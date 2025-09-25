
import pyrebase
from google.cloud import firestore
import time
import random
from datetime import datetime

# ==============================================================================
#  1. CONFIGURE YOUR DEVICE
# ==============================================================================
# Copy this from your Firebase Project Settings
firebaseConfig = {
    "apiKey": "AIzaSyCqe_Hun-vYEVKlfH9sB2O0jAPnE0q8svw",
    "authDomain": "farm-sentinel-ac85e.firebaseapp.com",
    "projectId": "farm-sentinel-ac85e",
    "storageBucket": "farm-sentinel-ac85e.firebasestorage.app",
    "messagingSenderId": "631017257439",
    "appId": "1:631017257439:web:2b0cdd560e32ba8422ec6a",
    "databaseURL": ""
}
  

# Credentials for the device user you created
DEVICE_EMAIL = "samuelibe200@gmail.com"
DEVICE_PASSWORD = "prosperity"

# Details specific to this physical node
FARM_ID = "farm_SES123" # e.g., "farm_abc123"
NODE_ID = "FS-N001" # The ID for this specific node

# ==============================================================================

def send_status_ping(db: firestore.Client):
    """Writes or updates the node's status document in Firestore."""
    try:
        # This is mock data - you would replace this with real sensor readings
        battery_level = random.randint(70, 100)
        health_status = "ok"
        if battery_level < 20:
            health_status = "warning"
            
        node_data = {
            "id": NODE_ID,
            "status": "active",
            "battery": battery_level,
            "health": health_status,
            "lastPing": datetime.utcnow(), # Use Firestore's native timestamp
            "location": { "x": 100, "y": 150 } # Example coordinates
        }
        
        # Path to the node document
        node_ref = db.collection("farms").document(FARM_ID).collection("nodes").document(NODE_ID)
        
        # Set the data in Firestore. This will create the doc if it doesn't exist.
        node_ref.set(node_data, merge=True)
        
        print(f"[{datetime.now()}] Ping success: Sent status for {NODE_ID} with battery {battery_level}%.")

    except Exception as e:
        print(f"Error sending status ping: {e}")

def send_alert(db: firestore.Client, severity):
    """Creates a new alert document in Firestore."""
    try:
        alert_data = {
            "nodeId": NODE_ID,
            "severity": severity,
            "timestamp": datetime.utcnow(), # Use Firestore's native timestamp
            "photoUrl": "https://picsum.photos/seed/bird-capture/600/400" # Placeholder image
        }
        
        # Path to the alerts subcollection
        alerts_ref = db.collection("farms").document(FARM_ID).collection("alerts")
        
        # Add a new document with an auto-generated ID
        alerts_ref.add(alert_data)
        
        print(f"[{datetime.now()}] Alert success: Sent '{severity}' alert for {NODE_ID}.")

    except Exception as e:
        print(f"Error sending alert: {e}")

def main():
    print("Starting Farm Sentinel Node...")
    
    # Initialize Pyrebase for authentication
    try:
        firebase = pyrebase.initialize_app(firebaseConfig)
        auth = firebase.auth()
        print("Pyrebase auth initialized successfully.")
    except Exception as e:
        print(f"Failed to initialize Pyrebase: {e}")
        return

    # Authenticate the device
    try:
        user = auth.sign_in_with_email_and_password(DEVICE_EMAIL, DEVICE_PASSWORD)
        print("Device authenticated successfully.")
    except Exception as e:
        print(f"Authentication failed: {e}")
        print("Please check your DEVICE_EMAIL and DEVICE_PASSWORD.")
        return
        
    # Initialize Firestore Client
    # This automatically uses the project ID from your config
    try:
        db = firestore.Client(project=firebaseConfig["projectId"])
        print("Firestore client initialized successfully.")
    except Exception as e:
        print(f"Failed to initialize Firestore: {e}")
        return

    # --- Main Loop ---
    ping_interval = 60  # seconds
    alert_check_interval = 300 # seconds
    
    last_ping_time = 0
    last_alert_time = 0
    
    while True:
        current_time = time.time()
        
        # Refresh the auth token every 50 minutes (Firebase tokens expire after 1 hour)
        # Note: google-cloud-firestore does NOT use these tokens. This is only
        # necessary if you were calling REST APIs directly with the token.
        # It's good practice to keep it here in case you add other calls.
        if 'startTime' in user and current_time - user['startTime'] > 3000:
             try:
                user = auth.refresh(user['refreshToken'])
                print("Refreshed auth token.")
             except Exception as e:
                print(f"Failed to refresh token: {e}")
                # Attempt to re-authenticate as a fallback
                try:
                    user = auth.sign_in_with_email_and_password(DEVICE_EMAIL, DEVICE_PASSWORD)
                except:
                    print("Re-authentication failed. Exiting.")
                    break

        # Send status ping
        if current_time - last_ping_time > ping_interval:
            send_status_ping(db)
            last_ping_time = current_time

        # Simulate sending an alert
        if current_time - last_alert_time > alert_check_interval:
            if random.choice([True, False]): 
                severity = random.choice(["low", "medium", "high"])
                send_alert(db, severity)
            last_alert_time = current_time

        time.sleep(10)

if __name__ == "__main__":
    main()
