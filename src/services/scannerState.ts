let scannerEnabled = false;

export function setScannerEnabled(value: boolean): void {
  scannerEnabled = value;
}

export function isScannerEnabled(): boolean {
  return scannerEnabled;
}
