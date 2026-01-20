# Cold Email Automation

This tool automates sending personalized cold emails using data from Google Sheets, AI-generated content from OpenAI, and your Gmail account.

## Prerequisites

1.  **Node.js** installed.
2.  A **Google Cloud Project** with the Google Sheets API enabled.
3.  A **Gmail Account** with an App Password.
4.  An **OpenAI API Key**.

## Setup Guide

### 1. Google Sheets Setup
1.  Go to the [Google Cloud Console](https://console.cloud.google.com/).
2.  Create a new project.
3.  Enable the **Google Sheets API**.
4.  Create a **Service Account**:
    -   Go to IAM & Admin -> Service Accounts.
    -   Create a new service account.
    -   Go to the "Keys" tab -> Add Key -> Create new key -> **JSON**.
    -   Open the downloaded JSON file. You will need the `client_email` and `private_key` for your `.env` file.
5.  **Create your Google Sheet**:
    -   Create a new sheet.
    -   Add headers in Row 1: `Name`, `Email`, `Company`, `Role`, `Status`, `Last Contact`.
    -   **Share the sheet** with the `client_email` address (from step 4) just like you would share with a real person. Give it "Editor" access.
    -   Copy the **Sheet ID** from the URL (the long string between `/d/` and `/edit`).

### 2. Gmail Setup
1.  Go to your Google Account Security settings.
2.  Enable **2-Step Verification** (if not already on).
3.  Search for **"App Passwords"**.
4.  Create a new App Password (name it "Email Bot").
5.  Copy the 16-character password into your `.env`.

### 3. OpenAI Setup
1.  Get your API key from [platform.openai.com](https://platform.openai.com).

### 4. Configuration
1.  Open the `.env` file in this folder.
2.  Fill in all the fields with the values you gathered above.

## Usage

1.  Open a terminal in this folder.
2.  Run the bot:
    ```bash
    npm start
    ```
3.  The bot will:
    -   Read rows from the sheet.
    -   Skip rows where `Status` is 'Sent'.
    -   Generate an email for new rows.
    -   Send the email.
    -   Update the sheet with 'Sent' status.
