/**
 * Formats a numeric amount into a currency string with appropriate thousand separators
 */
export const formatCurrency = (amount: number, symbol: string = '$'): string => {
  const absoluteAmount = isNaN(amount) ? 0 : amount;
  // Format with thousand separators and 2 decimal points
  const formattedVal = absoluteAmount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  
  // Custom alignment: standard currency prepend
  return `${symbol}${formattedVal}`;
};

/**
 * Formats an ISO Date string into a clean date representation (e.g. 28 Jun 2026)
 */
export const formatDate = (isoString: string): string => {
  try {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return 'N/A';
    
    const day = String(date.getDate()).padStart(2, '0');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    
    return `${day} ${month} ${year}`;
  } catch {
    return 'N/A';
  }
};

/**
 * Formats an ISO Date string into local 12-hour AM/PM format (e.g. 11:15 PM)
 */
export const formatTime = (isoString: string): string => {
  try {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return 'N/A';
    
    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    const strHours = String(hours).padStart(2, '0');
    
    return `${strHours}:${minutes} ${ampm}`;
  } catch {
    return 'N/A';
  }
};

/**
 * Generates a unique, professional invoice number based on date and sequential count
 */
export const generateInvoiceNumber = (sequenceNumber: number): string => {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  const paddedSeq = String(sequenceNumber).padStart(4, '0');
  
  return `INV-${yyyy}${mm}${dd}-${paddedSeq}`;
};
export const getFullDateTimeString = (isoString: string): string => {
  return `${formatDate(isoString)} at ${formatTime(isoString)}`;
};
