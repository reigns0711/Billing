/*
 *
 *  actions
 *
 */

import {
  //LOAD_VIDEO_TEAM
  LOAD_PURCHASE_RETURN,
  LOAD_PURCHASE_RETURN_SUCCESS,
  LOAD_PURCHASE_RETURN_ERROR,
  LOAD_PURCHASE_LINK_INVOICES,
  LOAD_PURCHASE_LINK_INVOICES_SUCCESS,
  LOAD_PURCHASE_LINK_INVOICES_ERROR,
  CREATE_PURCHASE_RETURN,
  CREATE_PURCHASE_RETURN_SUCCESS,
  CREATE_PURCHASE_RETURN_ERROR,
  UPDATE_PURCHASE_RETURN,
  UPDATE_PURCHASE_RETURN_SUCCESS,
  UPDATE_PURCHASE_RETURN_ERROR,
  LOAD_PURCHASE_RETURN_PARTY_VENDOR_ADDRESS,
  LOAD_PURCHASE_RETURN_PARTY_VENDOR_ADDRESS_SUCCESS,
  LOAD_PURCHASE_RETURN_PARTY_VENDOR_ADDRESS_ERROR,
  CREATE_PURCHASE_PARTY_RETURN_VENDOR_ADDRESS,
  CREATE_PURCHASE_PARTY_RETURN_VENDOR_ADDRESS_SUCCESS,
  CREATE_PURCHASE_PARTY_RETURN_VENDOR_ADDRESS_ERROR,
  DELETE_PURCHASE_RETURN,
  DELETE_PURCHASE_RETURN_SUCCESS,
  DELETE_PURCHASE_RETURN_ERROR,
  LOAD_PURCHASE_RETURN_RECORDS_META_DATA,
  LOAD_PURCHASE_RETURN_RECORDS_META_DATA_SUCCESS,
  LOAD_PURCHASE_RETURN_RECORDS_META_DATA_ERROR,
  LOAD_PURCHASE_RETURN_PARTIES_TRANSACTION,
  LOAD_PURCHASE_RETURN_PARTIES_TRANSACTION_SUCCESS,
  LOAD_PURCHASE_RETURN_CATEGORY,
  LOAD_PURCHASE_RETURN_CATEGORY_SUCCESS,
  LOAD_PURCHASE_RETURN_CATEGORY_ERROR,
  CREATE_PURCHASE_RETURN_PARTIES_CATEGORY,
  CREATE_PURCHASE_RETURN_PARTIES_CATEGORY_SUCCESS,
  CREATE_PURCHASE_RETURN_PARTIES_CATEGORY_ERROR,
  LOAD_PURCHASE_RETURN_PARTIES_TRANSACTION_ERROR,
  LOAD_PURCHASE_RETURN_DASHBOARD_TRANSACTION,
  LOAD_PURCHASE_RETURN_DASHBOARD_TRANSACTION_SUCCESS,
  LOAD_PURCHASE_RETURN_DASHBOARD_TRANSACTION_ERROR,
  LOAD_PURCHASE_RETURN_TOTAL,
  LOAD_PURCHASE_RETURN_TOTAL_SUCCESS,
  LOAD_PURCHASE_RETURN_TOTAL_ERROR,
  LOAD_TOTAL_RETURN_PAID,
  LOAD_TOTAL_RETURN_PAID_SUCCESS,
  LOAD_TOTAL_RETURN_PAID_ERROR,
  LOAD_TOTAL_RETURN_UNPAID,
  LOAD_TOTAL_RETURN_UNPAID_SUCCESS,
  LOAD_TOTAL_RETURN_UNPAID_ERROR,
  LOAD_DEBIT_NOTE_LIST,
  LOAD_DEBIT_NOTE_LIST_SUCCESS,
  LOAD_DEBIT_NOTE_LIST_ERROR,
  LOAD_PURCHASE_RETURN_PRINT_RECEIPT,
  LOAD_PURCHASE_RETURN_PRINT_RECEIPT_SUCCESS,
  LOAD_PURCHASE_RETURN_PRINT_RECEIPT_ERROR,
  LOAD_PURCHASE_IMPORT_RAM_LIST,
  LOAD_PURCHASE_IMPORT_RAM_LIST_SUCCESS,
  LOAD_PURCHASE_IMPORT_RAM_LIST_ERROR,
  LOAD_PURCHASE_RETURN_BARCODE_LIST_UPDATE_LIST,
  LOAD_PURCHASE_RETURN_BARCODE_LIST_UPDATE_LIST_SUCCESS,
  LOAD_PURCHASE_RETURN_BARCODE_LIST_UPDATE_LIST_ERROR,
  LOAD_SCAN_BARCODE_LIST,
  LOAD_SCAN_BARCODE_LIST_SUCCESS,
  LOAD_SCAN_BARCODE_LIST_ERROR,
} from "./constants";

// load purchase
export function loadPurchaseInvoice(salesInvoiceList) {
  return {
    type: LOAD_PURCHASE_RETURN,
    salesInvoiceList,
  };
}

export function loadPurchaseInvoiceSuccess(purchase_return_list, success) {
  return {
    type: LOAD_PURCHASE_RETURN_SUCCESS,
    purchase_return_list,
    success,
  };
}

export function loadPurchaseInvoiceError(error) {
  return {
    type: LOAD_PURCHASE_RETURN_ERROR,
    error,
  };
}

// load sales invoice link
export function loadPurchaseLinkInvoices(salesInvoiceList) {
  return {
    type: LOAD_PURCHASE_LINK_INVOICES,
    salesInvoiceList,
  };
}

export function loadPurchaseLinkInvoicesSuccess(
  link_purchase_invoices,
  success
) {
  return {
    type: LOAD_PURCHASE_LINK_INVOICES_SUCCESS,
    link_purchase_invoices,
    success,
  };
}

export function loadPurchaseLinkInvoicesError(error) {
  return {
    type: LOAD_PURCHASE_LINK_INVOICES_ERROR,
    error,
  };
}

// load barCode
export function loadDebitNoteList(salesInvoiceList) {
  return {
    type: LOAD_DEBIT_NOTE_LIST,
    salesInvoiceList,
  };
}

export function loadDebitNoteListSuccess(debit_note_list, success) {
  return {
    type: LOAD_DEBIT_NOTE_LIST_SUCCESS,
    debit_note_list,
    success,
  };
}

export function loadDebitNoteListError(error) {
  return {
    type: LOAD_DEBIT_NOTE_LIST_ERROR,
    error,
  };
}
// load purchase receipt
export function loadPurchasePrintReceipt(purchaseReceipt) {
  return {
    type: LOAD_PURCHASE_RETURN_PRINT_RECEIPT,
    purchaseReceipt,
  };
}

export function loadPurchasePrintReceiptSuccess(
  purchase_print_receipt,
  success
) {
  return {
    type: LOAD_PURCHASE_RETURN_PRINT_RECEIPT_SUCCESS,
    purchase_print_receipt,
    success,
  };
}

export function loadPurchasePrintReceiptError(error) {
  return {
    type: LOAD_PURCHASE_RETURN_PRINT_RECEIPT_ERROR,
    error,
  };
}

// load purchase receipt
export function loadPurchaseImportRamList(purchaseReceipt) {
  return {
    type: LOAD_PURCHASE_IMPORT_RAM_LIST,
    purchaseReceipt,
  };
}

export function loadPurchaseImportRamListSuccess(import_ram_list, success) {
  return {
    type: LOAD_PURCHASE_IMPORT_RAM_LIST_SUCCESS,
    import_ram_list,
    success,
  };
}

export function loadPurchaseImportRamListError(error) {
  return {
    type: LOAD_PURCHASE_IMPORT_RAM_LIST_ERROR,
    error,
  };
}

// load barcode update
export function loadPurchaseBarcodeUpdateList(purchaseBarcode) {
  return {
    type: LOAD_PURCHASE_RETURN_BARCODE_LIST_UPDATE_LIST,
    purchaseBarcode,
  };
}

export function loadPurchaseBarcodeUpdateListSuccess(
  barcode_update_list,
  success
) {
  return {
    type: LOAD_PURCHASE_RETURN_BARCODE_LIST_UPDATE_LIST_SUCCESS,
    barcode_update_list,
    success,
  };
}

export function loadPurchaseBarcodeUpdateListError(error) {
  return {
    type: LOAD_PURCHASE_RETURN_BARCODE_LIST_UPDATE_LIST_ERROR,
    error,
  };
}

// load dropdown barcode
export function loadScanBarcodeList(purchaseBarcode) {
  return {
    type: LOAD_SCAN_BARCODE_LIST,
    purchaseBarcode,
  };
}

export function loadScanBarcodeListSuccess(scan_barcode_list, success) {
  return {
    type: LOAD_SCAN_BARCODE_LIST_SUCCESS,
    scan_barcode_list,
    success,
  };
}

export function loadScanBarcodeListError(error) {
  return {
    type: LOAD_SCAN_BARCODE_LIST_ERROR,
    error,
  };
}

// load parties
export function loadDashboardTransactions(transactionsList) {
  return {
    type: LOAD_PURCHASE_RETURN_DASHBOARD_TRANSACTION,
    transactionsList,
  };
}

export function loadDashboardTransactionsSuccess(
  dashboard_transactions,
  success
) {
  return {
    type: LOAD_PURCHASE_RETURN_DASHBOARD_TRANSACTION_SUCCESS,
    dashboard_transactions,
    success,
  };
}

export function loadDashboardTransactionsError(error) {
  return {
    type: LOAD_PURCHASE_RETURN_DASHBOARD_TRANSACTION_ERROR,
    error,
  };
}

// load total balance
export function loadPurchaseTotal(transactionsList) {
  return {
    type: LOAD_PURCHASE_RETURN_TOTAL,
    transactionsList,
  };
}

export function loadPurchaseTotalSuccess(purchase_total_list, success) {
  return {
    type: LOAD_PURCHASE_RETURN_TOTAL_SUCCESS,
    purchase_total_list,
    success,
  };
}

export function loadPurchaseTotalError(error) {
  return {
    type: LOAD_PURCHASE_RETURN_TOTAL_ERROR,
    error,
  };
}

// load total balance
export function loadTotalPaid(transactionsList) {
  return {
    type: LOAD_TOTAL_RETURN_PAID,
    transactionsList,
  };
}

export function loadTotalPaidSuccess(total_paid_list, success) {
  return {
    type: LOAD_TOTAL_RETURN_PAID_SUCCESS,
    total_paid_list,
    success,
  };
}

export function loadTotalPaidError(error) {
  return {
    type: LOAD_TOTAL_RETURN_PAID_ERROR,
    error,
  };
}

// load total balance
export function loadTotalUnPaid(transactionsList) {
  return {
    type: LOAD_TOTAL_RETURN_UNPAID,
    transactionsList,
  };
}

export function loadTotalUnPaidSuccess(total_unpaid_list, success) {
  return {
    type: LOAD_TOTAL_RETURN_UNPAID_SUCCESS,
    total_unpaid_list,
    success,
  };
}

export function loadTotalUnPaidError(error) {
  return {
    type: LOAD_TOTAL_RETURN_UNPAID_ERROR,
    error,
  };
}

// load pary address
export function loadPartyVendorAddress(addressList) {
  return {
    type: LOAD_PURCHASE_RETURN_PARTY_VENDOR_ADDRESS,
    addressList,
  };
}

export function loadPartyVendorAddressSuccess(party_address_list, success) {
  return {
    type: LOAD_PURCHASE_RETURN_PARTY_VENDOR_ADDRESS_SUCCESS,
    party_address_list,
    success,
  };
}

export function loadPartyVendorAddressError(error) {
  return {
    type: LOAD_PURCHASE_RETURN_PARTY_VENDOR_ADDRESS_ERROR,
    error,
  };
}

// Category

export function loadPartiesCategory(categoryList) {
  return {
    type: LOAD_PURCHASE_RETURN_CATEGORY,
    categoryList,
  };
}

export function loadPartiesCategorySuccess(category_list, success) {
  return {
    type: LOAD_PURCHASE_RETURN_CATEGORY_SUCCESS,
    category_list,
    success,
  };
}

export function loadPartiesCategoryError(error) {
  return {
    type: LOAD_PURCHASE_RETURN_CATEGORY_ERROR,
    error,
  };
}

//category list
export function createPartiesCategoryList(categoryList) {
  return {
    type: CREATE_PURCHASE_RETURN_PARTIES_CATEGORY,
    categoryList,
  };
}

export function createPartiesCategoryListSuccess(categoryList, success) {
  return {
    type: CREATE_PURCHASE_RETURN_PARTIES_CATEGORY_SUCCESS,
    categoryList,
    success,
  };
}

export function createPartiesCategoryListError(error) {
  return {
    type: CREATE_PURCHASE_RETURN_PARTIES_CATEGORY_ERROR,
    error,
  };
}

// party address create
export function createPartyVendorAddress(partyAddress) {
  return {
    type: CREATE_PURCHASE_PARTY_RETURN_VENDOR_ADDRESS,
    partyAddress,
  };
}

export function createPartyVendorAddressSuccess(partyAddress, success) {
  return {
    type: CREATE_PURCHASE_PARTY_RETURN_VENDOR_ADDRESS_SUCCESS,
    partyAddress,
    success,
  };
}

export function createPartyVendorAddressError(error) {
  return {
    type: CREATE_PURCHASE_PARTY_RETURN_VENDOR_ADDRESS_ERROR,
    error,
  };
}

// load parties
export function createPurchaseInvoiceList(purchaseInvoiceList) {
  return {
    type: CREATE_PURCHASE_RETURN,
    purchaseInvoiceList,
  };
}

export function createPurchaseInvoiceListSuccess(purchaseInvoiceList, success) {
  return {
    type: CREATE_PURCHASE_RETURN_SUCCESS,
    purchaseInvoiceList,
    success,
  };
}

export function createPurchaseInvoiceListError(error) {
  return {
    type: CREATE_PURCHASE_RETURN_ERROR,
    error,
  };
}
// load parties
export function updatePurchaseInvoiceList(salesInvoiceList) {
  return {
    type: UPDATE_PURCHASE_RETURN,
    salesInvoiceList,
  };
}

export function updatePurchaseInvoiceListSuccess(salesInvoiceList, success) {
  return {
    type: UPDATE_PURCHASE_RETURN_SUCCESS,
    salesInvoiceList,
    success,
  };
}

export function updatePurchaseInvoiceListError(error) {
  return {
    type: UPDATE_PURCHASE_RETURN_ERROR,
    error,
  };
}
// load parties
export function deletePurchaseInvoiceList(salesInvoiceList) {
  return {
    type: DELETE_PURCHASE_RETURN,
    salesInvoiceList,
  };
}

export function deletePurchaseInvoiceListSuccess(salesInvoiceList, success) {
  return {
    type: DELETE_PURCHASE_RETURN_SUCCESS,
    salesInvoiceList,
    success,
  };
}

export function deletePurchaseInvoiceListError(error) {
  return {
    type: DELETE_PURCHASE_RETURN_ERROR,
    error,
  };
}

// load parties transaction
export function loadPartiesTransaction(purchaseInvoiceList) {
  return {
    type: LOAD_PURCHASE_RETURN_PARTIES_TRANSACTION,
    purchaseInvoiceList,
  };
}

export function loadPartiesTransactionSuccess(
  parties_transaction_list,
  success
) {
  return {
    type: LOAD_PURCHASE_RETURN_PARTIES_TRANSACTION_SUCCESS,
    parties_transaction_list,
    success,
  };
}

export function loadPartiesTransactionError(error) {
  return {
    type: LOAD_PURCHASE_RETURN_PARTIES_TRANSACTION_ERROR,
    error,
  };
}

export function loadPurchaseInvoiceRecordsMetaData() {
  return {
    type: LOAD_PURCHASE_RETURN_RECORDS_META_DATA,
  };
}

/**
 *
 * @param {object} recordsMetaData
 * @returns
 */
export function loadPurchaseInvoiceRecordsMetaDataSuccess(recordsMetaData) {
  return {
    type: LOAD_PURCHASE_RETURN_RECORDS_META_DATA_SUCCESS,
    recordsMetaData,
  };
}

/**
 *
 * @param {string} error
 * @returns
 */
export function loadPurchaseInvoiceRecordsMetaDataError(error) {
  return {
    type: LOAD_PURCHASE_RETURN_RECORDS_META_DATA_ERROR,
    error,
  };
}

const actions = {
  loadPurchaseInvoice,
  loadPurchaseInvoiceSuccess,
  loadPurchaseInvoiceError,
  loadPurchaseLinkInvoices,
  loadPurchaseLinkInvoicesSuccess,
  loadPurchaseLinkInvoicesError,

  loadDebitNoteList,
  loadDebitNoteListSuccess,
  loadDebitNoteListError,

  loadPurchasePrintReceipt,
  loadPurchasePrintReceiptSuccess,
  loadPurchasePrintReceiptError,

  loadPurchaseImportRamList,
  loadPurchaseImportRamListSuccess,
  loadPurchaseImportRamListError,

  loadPurchaseBarcodeUpdateList,
  loadPurchaseBarcodeUpdateListSuccess,
  loadPurchaseBarcodeUpdateListError,

  loadScanBarcodeList,
  loadScanBarcodeListSuccess,
  loadScanBarcodeListError,

  loadDashboardTransactions,
  loadDashboardTransactionsSuccess,
  loadDashboardTransactionsError,

  loadPurchaseTotal,
  loadPurchaseTotalSuccess,
  loadPurchaseTotalError,
  loadTotalPaid,
  loadTotalPaidSuccess,
  loadTotalPaidError,
  loadTotalUnPaid,
  loadTotalUnPaidSuccess,
  loadTotalUnPaidError,

  loadPartyVendorAddress,
  loadPartyVendorAddressSuccess,
  loadPartyVendorAddressError,

  loadPartiesCategory,
  loadPartiesCategorySuccess,
  loadPartiesCategoryError,

  createPartiesCategoryList,
  createPartiesCategoryListSuccess,
  createPartiesCategoryListError,

  loadPartiesTransaction,
  loadPartiesTransactionSuccess,
  loadPartiesTransactionError,

  createPurchaseInvoiceList,
  createPurchaseInvoiceListSuccess,
  createPurchaseInvoiceListError,

  createPartyVendorAddress,
  createPartyVendorAddressSuccess,
  createPartyVendorAddressError,

  updatePurchaseInvoiceList,
  updatePurchaseInvoiceListSuccess,
  updatePurchaseInvoiceListError,

  deletePurchaseInvoiceList,
  deletePurchaseInvoiceListSuccess,
  deletePurchaseInvoiceListError,

  loadPurchaseInvoiceRecordsMetaData,
  loadPurchaseInvoiceRecordsMetaDataSuccess,
  loadPurchaseInvoiceRecordsMetaDataError,
};

export default actions;
