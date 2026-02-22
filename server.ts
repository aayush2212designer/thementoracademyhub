import express from "express";
import { createServer as createViteServer } from "vite";
import { google } from "googleapis";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Google Sheets API Setup
  let sheetsClient: any = null;

  async function getSheetsClient() {
    if (!sheetsClient) {
      const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || "web-enquiries@applied-arcanum-488117-k2.iam.gserviceaccount.com";
      const key = (process.env.GOOGLE_PRIVATE_KEY || "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC4F2PX4dTQoaoJ\nL0HCLaoubHTEdtXJiEzstAxvMrVEpk9tp6QLtb3+njjqdxhnlpJ8UBq4hZs9i43k\nU4izjHKzBBMLSZ59PmVPGAEfTEVo7MKcnIL22KzP4yXf9uRhciigUG8Nug6Uo2ig\neY+/Ajqyxg7K3SC2yWZZ16faz/MMFscyqNKSFOe7mFRUOJmGG5eClITTlOI5zIBr\nBhF3wu2lYIdxOnFwOqLDY7QWGukbe05swcoMVdHBYEhY4HOvO1+9CmXzxYCx8+FF\n+kGfVf8K2ddOqqtOydOwn229ksUrIcv9fkXM9mjQO+wyFuLL/ALinhZoXr2tjS72\nbi++s8MTAgMBAAECggEAMWSVNWcyYof9x1kWm7ME5k/TRKNd2STo/tmQPIWufSzi\nQtmn+jxZLefl/YLW2XRc+V3EzZ2LeYfoGksPcp1MaRu+wFiQXapQJFicdHlSZkSg\nMsULno+kTmLz1pO30y1+GQV7xoMVRmxRtjznhKhkd3MMpQGPtXt0KsbiEqOY4rUE\nlyFaCZZjUMrMdqE2AtR0kzO4recHksQka04EKLhBfcdDa8A7KTrcNmedfqiP2r4I\n+TmzqyiryoRLMtpHVGt1sM6g89sLPoOmvITrTfccQrf2JHAawPlgyK4492LtjqN2\nyaQOj5dIFyGDefVGaLra+6yRFjmvSEj2wrla/SCLAQKBgQDztZKfwNQLyTG6mPyC\nm2LsG9Vb6MBW9sBH831yRzv/5xu+NST5aVSo1wdlQ/nMEQP1yewQkQshJVXFYZrQ\nH1OsNVIJAiLVQlOv0wgbGsjbUB3sl8RViLG2tltntf6qURmjaJp0Az74X+Nt/ChF\n6NblqH9btzvNiIiruar9MStJ2wKBgQDBYB2is6n1stX8PmnLYsP5ylLnNHF3Ficj\nC2odWC3MHLboozkCBaVfd16UnHcW77V8osvA3WmR0K8dxC27G6C9mdOXYBtYXt7G\n/k6DayA1Sim8Ldc0rkY1o6B585sFZgNrtc8zkbnjxEv+KP4245eqhqWl63KF5U4i\noWP1ba99KQKBgQCwaLuU9hDH40Ai8QC/TdkiTdd4axdnG7/9lSw2H4g36cN0QKXe\nADeu68/HppfX9m0map59M3CZ8puOf+N/SV3Y5tPV/3zVX+iR+jEA5beEwQ6YJxeQ\nTp1NQ90QSnXoNUJYvawn0/2t7kMDZyaDzFJZ9UkTS6R3V6COpZw3IHNURwKBgCV2\n0qcH+eChMjX5fZOq4d8OJLuofGcfApwWhQuEXvMRiRpPLSdIIr75KHjQS35FGLs5\n6xHFk8NtU9AHhvieJKk3GThVpVacorqY4GszoPzSDn3nv670KKQRvHCEEr+cAQOo\nKKmMDSCkkjh+hqnptCOUjJk1oW1xfI7XB7+v7XTpAoGAeA6oGof6RFPvLVnKhsQB\nSNlsFVIWj1QytnjVohWszj9Be6eqUeTnxwoTTOQnhRrLL4jrGCdNlPe+uL+RYemA\n6w68X3XwRQpbbpA7LGWNtw+LKLpwxjIMX8Hv1V+nxMLXVMSYtHGR2bq4oVlZxWWF\nve6LMC/v/JIBINTKOIIhpvM=\n-----END PRIVATE KEY-----\n").replace(/\\n/g, "\n");

      if (!email || !key) {
        throw new Error("Google credentials are missing");
      }

      const auth = new google.auth.JWT({
        email,
        key,
        scopes: ["https://www.googleapis.com/auth/spreadsheets"],
      });

      sheetsClient = google.sheets({ version: "v4", auth });
    }
    return sheetsClient;
  }

  // API Route for Enquiry Form
  app.post("/api/enquiry", async (req, res) => {
    try {
      const { name, course, board, mobile, message, source = "Admission Form" } = req.body;
      const sheetId = process.env.GOOGLE_SHEET_ID || "1YmBwiKZO9zi7kg-cTFbe7sYPrOMUygIDqDA7p2lXF4I";

      const sheets = await getSheetsClient();
      const timestamp = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });

      // Prepare row data based on what's provided
      const rowData = [
        timestamp,
        name || "N/A",
        mobile || "N/A",
        course || "N/A",
        board || "N/A",
        message || "N/A",
        source
      ];

      await sheets.spreadsheets.values.append({
        spreadsheetId: sheetId,
        range: "A:G", // Expanded range for source and message
        valueInputOption: "USER_ENTERED",
        requestBody: {
          values: [rowData],
        },
      });

      console.log(`Successfully added ${source} to sheet:`, name);
      res.status(200).json({ success: true, message: "Submitted successfully" });
    } catch (error: any) {
      console.error("Google Sheets Error:", error.response?.data || error.message);
      const errorMessage = error.response?.data?.error?.message || error.message;
      res.status(500).json({ success: false, message: `Google Sheets Error: ${errorMessage}` });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
