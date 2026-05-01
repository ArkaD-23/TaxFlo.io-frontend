"use client";

import { useState, useEffect } from "react";
import styles from "./page.module.css";

type OCRResult = {
  id?: number;
  gstin: string;
  total_amount: number;
  raw_text: string;
  created_at?: string;
};

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<OCRResult | null>(null);
  const [invoices, setInvoices] = useState<OCRResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/invoices");
      if (response.ok) {
        const data = await response.json();
        setInvoices(data || []);
      }
    } catch (err) {
      console.error("Failed to fetch invoices", err);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append("invoice", file);

    try {
      const response = await fetch("http://localhost:8080/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const data: OCRResult = await response.json();
      setResult(data);
      fetchInvoices(); // Refresh the list
    } catch (err) {
      setError("Failed to process invoice. Is the backend running?");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>TaxFlo.io</h1>
        <p>GST Reconciliation for Freelancers & SMEs</p>
      </header>

      <main className={styles.main}>
        <section className={styles.uploadSection}>
          <h2>Upload Invoice</h2>
          <div className={styles.dropzone}>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              accept="image/*,application/pdf"
            />
            <button 
              onClick={handleUpload} 
              disabled={!file || loading}
              className={styles.button}
            >
              {loading ? "Processing..." : "Process Invoice"}
            </button>
          </div>
          {error && <p className={styles.error}>{error}</p>}
        </section>

        {result && (
          <section className={styles.resultSection}>
            <h2>Extraction Result</h2>
            <div className={styles.resultCard}>
              <div className={styles.field}>
                <strong>GSTIN:</strong> <span>{result.gstin || "Not found"}</span>
              </div>
              <div className={styles.field}>
                <strong>Total Amount:</strong> <span>₹{result.total_amount.toFixed(2)}</span>
              </div>
              <details className={styles.rawText}>
                <summary>View Raw OCR Text</summary>
                <pre>{result.raw_text}</pre>
              </details>
            </div>
          </section>
        )}

        <section className={styles.historySection}>
          <h2>Invoice History</h2>
          {invoices.length === 0 ? (
            <p>No invoices uploaded yet.</p>
          ) : (
            <div className={styles.invoiceGrid}>
              {invoices.map((inv) => (
                <div key={inv.id} className={styles.historyCard}>
                  <div className={styles.historyHeader}>
                    <strong>ID: #{inv.id}</strong>
                    <span>{inv.created_at ? new Date(inv.created_at).toLocaleDateString() : ""}</span>
                  </div>
                  <div className={styles.field}>
                    <strong>GSTIN:</strong> {inv.gstin || "N/A"}
                  </div>
                  <div className={styles.field}>
                    <strong>Amount:</strong> ₹{inv.total_amount.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className={styles.footer}>
        <p>© 2026 TaxFlo.io - Built for India's Tax Administration 3.0</p>
      </footer>
    </div>
  );
}
