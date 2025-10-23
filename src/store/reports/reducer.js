/*
 *
 *   reducer
 *
 */
import { produce } from "immer";

import {
  LOAD_PURCHASE_INVOICE_REPORT_SUCCESS,
  LOAD_PURCHASE_INVOICE_REPORT_ERROR,
  LOAD_PURCHASE_INVOICE_BARCODE_SUCCESS,
  LOAD_PURCHASE_INVOICE_BARCODE_ERROR,
  LOAD_LEDGER_STATEMENT_REPORT_SUCCESS,
  LOAD_LEDGER_STATEMENT_REPORT_ERROR,
  LOAD_PARTY_WISE_OUTSTANDING_REPORT_SUCCESS,
  LOAD_PARTY_WISE_OUTSTANDING_REPORT_ERROR,
  LOAD_PURCHASE_RETURN_SUMMARY_REPORT_SUCCESS,
  LOAD_PURCHASE_RETURN_SUMMARY_REPORT_ERROR,
  LOAD_RECORDS_VALID_CACHE,
  LOAD_REPORTS_META_DATA_SUCCESS,
  LOAD_REPORTS_META_DATA_ERROR,
  LOAD_BILL_STATUS_META_DATA_SUCCESS,
  LOAD_BILL_STATUS_META_DATA_ERROR,
  CREATE_PURCHASE_INVOICE_SUCCESS,
  CREATE_PURCHASE_INVOICE_ERROR,
  UPDATE_PURCHASE_INVOICE_SUCCESS,
  UPDATE_PURCHASE_INVOICE_ERROR,
  DELETE_PURCHASE_INVOICE_SUCCESS,
  DELETE_PURCHASE_INVOICE_ERROR,
  LOAD_PURCHASE_INVOICE_CATEGORY_SUCCESS,
  LOAD_PURCHASE_INVOICE_CATEGORY_ERROR,
  CREATE_PURCHASE_INVOICE_PARTIES_CATEGORY_SUCCESS,
  CREATE_PURCHASE_INVOICE_PARTIES_CATEGORY_ERROR,
  LOAD_PARTIES_TRANSACTION_SUCCESS,
  LOAD_PARTIES_TRANSACTION_ERROR,
  LOAD_PARTY_VENDOR_ADDRESS_SUCCESS,
  LOAD_PARTY_VENDOR_ADDRESS_ERROR,
  CREATE_PARTY_VENDOR_ADDRESS_SUCCESS,
  CREATE_PARTY_VENDOR_ADDRESS_ERROR,
  LOAD_REPORTS_DASHBOARD_TRANSACTION_SUCCESS,
  LOAD_REPORTS_DASHBOARD_TRANSACTION_ERROR,
  LOAD_PURCHASE_REPORT_TOTAL_SUCCESS,
  LOAD_PURCHASE_REPORT_TOTAL_ERROR,
  LOAD_TOTAL_REPORT_PAID_SUCCESS,
  LOAD_TOTAL_REPORT_PAID_ERROR,
  LOAD_TOTAL_REPORT_UNPAID_SUCCESS,
  LOAD_TOTAL_REPORT_UNPAID_ERROR,
  //reports
  LOAD_STOCK_REPORT_DETAILS_SUCCESS,
  LOAD_STOCK_REPORT_DETAILS_ERROR,
  LOAD_STOCK_SUMMARY_REPORT_DETAILS_SUCCESS,
  LOAD_STOCK_SUMMARY_REPORT_DETAILS_ERROR,
  LOAD_ITEMS_QUANTITY_REPORT_SUCCESS,
  LOAD_ITEMS_QUANTITY_REPORT_ERROR,
  LOAD_SALES_ITEMS_QUANTITY_REPORT_SUCCESS,
  LOAD_SALES_ITEMS_QUANTITY_REPORT_ERROR,
  LOAD_SALES_FILTER_REPORT_SUCCESS,
  LOAD_SALES_FILTER_REPORT_ERROR,
  LOAD_SALES_SUMMARY_REPORT_SUCCESS,
  LOAD_SALES_SUMMARY_REPORT_ERROR,
  LOAD_PURCHASE_SUMMARY_REPORT_SUCCESS,
  LOAD_PURCHASE_SUMMARY_REPORT_ERROR,
  LOAD_SALES_RETURN_REPORT_SUCCESS,
  LOAD_SALES_RETURN_REPORT_ERROR,
  LOAD_SALES_RETURN_ITEMS_REPORT_SUCCESS,
  LOAD_SALES_RETURN_ITEMS_REPORT_ERROR,
  LOAD_PROFIT_REPORT_LIST_SUCCESS,
  LOAD_PROFIT_REPORT_LIST_ERROR,
  LOAD_PURCHASE_ORDERS_REPORT_SUCCESS,
  LOAD_QUOTATION_ESTIMATION_REPORT_SUCCESS,
  LOAD_PURCHASE_ORDERS_REPORT_ERROR,
  LOAD_QUOTATION_ESTIMATION_REPORT_ERROR,
  LOAD_CREDIT_SUMMARY_REPORT_SUCCESS,
  LOAD_DEBIT_SUMMARY_REPORT_SUCCESS,
  LOAD_DEBIT_SUMMARY_REPORT_ERROR,
  LOAD_B2B_INVOICES_REPORT_SUCCESS,
  LOAD_B2B_INVOICES_REPORT_ERROR,
  LOAD_HSN_SUMMARY_REPORT_SUCCESS,
  LOAD_HSN_SUMMARY_REPORT_ERROR,
  LOAD_DOCUMENT_SUMMARY_REPORT_SUCCESS,
  LOAD_DOCUMENT_SUMMARY_REPORT_ERROR,
  LOAD_TAX_REPORT_LIST_SUCCESS,
  LOAD_TAX_REPORT_LIST_ERROR,
  LOAD_CUSTOMER_WISE_TAX_REPORT_SUCCESS,
  LOAD_CUSTOMER_WISE_TAX_REPORT_ERROR,
  LOAD_DAY_BOOK_REPORT_LIST_SUCCESS,
  LOAD_DAY_BOOK_REPORT_LIST_ERROR,
  LOAD_ACCOUNT_LEDGER_REPORT_SUCCESS,
  LOAD_ACCOUNT_LEDGER_REPORT_ERROR,
  LOAD_STOCK_MOVEMENT_REPORT_SUCCESS,
  LOAD_STOCK_MOVEMENT_REPORT_ERROR,
  LOAD_CREDIT_SUMMARY_REPORT_ERROR,
  LOAD_TICKETING_DETAILS_SUCCESS,
  LOAD_TICKETING_DETAILS_ERROR,
  LOAD_TICKET_REPLY_LIST_SUCCESS,
  LOAD_TICKET_REPLY_LIST_ERROR,
  LOAD_FAVOURITES_REPORTS_SUCCESS,
  LOAD_FAVOURITES_REPORTS_ERROR,
} from "./constants";

const initialState = {
  favourite_report_list: [],
  purchase_invoice_list: [],
  b2b_invoices_list: [],
  hsn_summary_report: [],
  ticketing_details_report: [],
  ticket_reply_list: [],
  tax_report_details: [],
  customer_wise_tax_details: [],
  day_book_reports: [],
  ledger_account_reports: [],
  stock_movement_reports: [],
  document_summary_report: [],
  purchase_barcode_list: [],
  stock_summary_report: {},
  profit_report_list: {},
  party_ledger_statement: [],
  party_wise_outstanding: [],
  dashboard_transactions: [],
  purchase_total_list: [],
  total_paid_list: [],
  total_unpaid_list: [],
  parties_collect_list: [],
  parties_pay_list: [],
  category_list: [],
  party_address_list: [],
  parties_transaction_list: [],
  stock_report_list: {},
  item_quantity_report: {},
  sales_item_quantity_report: {},
  sales_filter_report: {},
  sales_summary_report: {},
  purchase_summary_report: {},
  purchase_return_summary_report: {},
  credit_summary_report: {},
  debit_summary_report: {},
  purchase_orders_report: {},
  quotation_estimation_report: {},
  sales_return_report: {},
  sales_return_items_report: {},
  record: {},
  records: {},
  recordsMetaData: {},
  billStatusMetaData: {},
  loading: false,
  error: false,
  success: false,
  lastUpdate: null,
};

const Reducer = (
  state = initialState,
  {
    type,
    favourite_report_list,
    purchase_invoice_list,
    b2b_invoices_list,
    hsn_summary_report,
    tax_report_details,
    ticketing_details_report,
    ticket_reply_list,
    customer_wise_tax_details,
    day_book_reports,
    ledger_account_reports,
    stock_movement_reports,
    document_summary_report,
    purchase_barcode_list,
    party_ledger_statement,
    stock_summary_report,
    profit_report_list,
    dashboard_transactions,
    purchase_total_list,
    total_paid_list,
    total_unpaid_list,
    party_address_list,
    category_list,
    parties_transaction_list,
    stock_report_list,
    item_quantity_report,
    sales_item_quantity_report,
    sales_filter_report,
    sales_summary_report,
    party_wise_outstanding,
    purchase_summary_report,
    purchase_return_summary_report,
    credit_summary_report,
    debit_summary_report,
    purchase_orders_report,
    quotation_estimation_report,
    sales_return_report,
    sales_return_items_report,
    record,
    recordsMetaData = {},
    billStatusMetaData = {},
    error,
    success,
  }
) => {
  return produce(state, (draft) => {
    switch (type) {
      case LOAD_RECORDS_VALID_CACHE:
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_FAVOURITES_REPORTS_SUCCESS:
        draft.favourite_report_list = favourite_report_list;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_PURCHASE_INVOICE_REPORT_SUCCESS:
        draft.purchase_invoice_list = purchase_invoice_list;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_B2B_INVOICES_REPORT_SUCCESS:
        draft.b2b_invoices_list = b2b_invoices_list;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_DOCUMENT_SUMMARY_REPORT_SUCCESS:
        draft.document_summary_report = document_summary_report;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_TICKETING_DETAILS_SUCCESS:
        draft.ticketing_details_report = ticketing_details_report;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_TICKET_REPLY_LIST_SUCCESS:
        draft.ticket_reply_list = ticket_reply_list;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_HSN_SUMMARY_REPORT_SUCCESS:
        draft.hsn_summary_report = hsn_summary_report;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_TAX_REPORT_LIST_SUCCESS:
        draft.tax_report_details = tax_report_details;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_CUSTOMER_WISE_TAX_REPORT_SUCCESS:
        draft.customer_wise_tax_details = customer_wise_tax_details;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_DAY_BOOK_REPORT_LIST_SUCCESS:
        draft.day_book_reports = day_book_reports;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_ACCOUNT_LEDGER_REPORT_SUCCESS:
        draft.ledger_account_reports = ledger_account_reports;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_STOCK_MOVEMENT_REPORT_SUCCESS:
        draft.stock_movement_reports = stock_movement_reports;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_LEDGER_STATEMENT_REPORT_SUCCESS:
        draft.party_ledger_statement = party_ledger_statement;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_PARTY_WISE_OUTSTANDING_REPORT_SUCCESS:
        draft.party_wise_outstanding = party_wise_outstanding;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_PURCHASE_INVOICE_BARCODE_SUCCESS:
        draft.purchase_barcode_list = purchase_barcode_list;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_REPORTS_DASHBOARD_TRANSACTION_SUCCESS:
        draft.dashboard_transactions = dashboard_transactions;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_PURCHASE_REPORT_TOTAL_SUCCESS:
        draft.purchase_total_list = purchase_total_list;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_TOTAL_REPORT_PAID_SUCCESS:
        draft.total_paid_list = total_paid_list;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_TOTAL_REPORT_UNPAID_SUCCESS:
        draft.total_unpaid_list = total_unpaid_list;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_PARTY_VENDOR_ADDRESS_SUCCESS:
        draft.party_address_list = party_address_list;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_PURCHASE_INVOICE_CATEGORY_SUCCESS:
        draft.category_list = category_list;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_STOCK_REPORT_DETAILS_SUCCESS:
        draft.stock_report_list = stock_report_list;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_ITEMS_QUANTITY_REPORT_SUCCESS:
        draft.item_quantity_report = item_quantity_report;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_SALES_ITEMS_QUANTITY_REPORT_SUCCESS:
        draft.sales_item_quantity_report = sales_item_quantity_report;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_SALES_FILTER_REPORT_SUCCESS:
        draft.sales_filter_report = sales_filter_report;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_SALES_SUMMARY_REPORT_SUCCESS:
        draft.sales_summary_report = sales_summary_report;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_PURCHASE_SUMMARY_REPORT_SUCCESS:
        draft.purchase_summary_report = purchase_summary_report;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_PURCHASE_RETURN_SUMMARY_REPORT_SUCCESS:
        draft.purchase_return_summary_report = purchase_return_summary_report;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_CREDIT_SUMMARY_REPORT_SUCCESS:
        draft.credit_summary_report = credit_summary_report;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_DEBIT_SUMMARY_REPORT_SUCCESS:
        draft.debit_summary_report = debit_summary_report;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_PURCHASE_ORDERS_REPORT_SUCCESS:
        draft.purchase_orders_report = purchase_orders_report;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_QUOTATION_ESTIMATION_REPORT_SUCCESS:
        draft.quotation_estimation_report = quotation_estimation_report;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_SALES_RETURN_REPORT_SUCCESS:
        draft.sales_return_report = sales_return_report;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_SALES_RETURN_ITEMS_REPORT_SUCCESS:
        draft.sales_return_items_report = sales_return_items_report;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_STOCK_SUMMARY_REPORT_DETAILS_SUCCESS:
        draft.stock_summary_report = stock_summary_report;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_PROFIT_REPORT_LIST_SUCCESS:
        draft.profit_report_list = profit_report_list;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case CREATE_PURCHASE_INVOICE_PARTIES_CATEGORY_SUCCESS:
        draft.record = [record].concat(state.record);
        draft.loading = false;
        draft.error = false;
        draft.success = success;
        break;
      case LOAD_PARTIES_TRANSACTION_SUCCESS:
        draft.parties_transaction_list = parties_transaction_list;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case CREATE_PURCHASE_INVOICE_SUCCESS:
        draft.record = [record].concat(state.record);
        draft.loading = false;
        draft.error = false;
        draft.success = success;
        break;
      case CREATE_PARTY_VENDOR_ADDRESS_SUCCESS:
        draft.record = [record].concat(state.record);
        draft.loading = false;
        draft.error = false;
        draft.success = success;
        break;
      case UPDATE_PURCHASE_INVOICE_SUCCESS:
        draft.record = [record].concat(state.record);
        draft.error = false;
        draft.success = success;
        break;
      case DELETE_PURCHASE_INVOICE_SUCCESS:
        draft.record = record;
        draft.error = false;
        draft.success = success;
        break;

      case LOAD_REPORTS_META_DATA_SUCCESS:
        draft.recordsMetaData = recordsMetaData;
        draft.error = false;
        draft.success = success;
        break;
      case LOAD_BILL_STATUS_META_DATA_SUCCESS:
        draft.billStatusMetaData = billStatusMetaData;
        draft.error = false;
        draft.success = success;
        break;

      case LOAD_PURCHASE_INVOICE_REPORT_ERROR:
      case LOAD_FAVOURITES_REPORTS_ERROR:
      case LOAD_TICKET_REPLY_LIST_ERROR:
      case LOAD_TICKETING_DETAILS_ERROR:
      case LOAD_CUSTOMER_WISE_TAX_REPORT_ERROR:
      case LOAD_TAX_REPORT_LIST_ERROR:
      case LOAD_DAY_BOOK_REPORT_LIST_ERROR:
      case LOAD_ACCOUNT_LEDGER_REPORT_ERROR:
      case LOAD_STOCK_MOVEMENT_REPORT_ERROR:
      case LOAD_PARTY_WISE_OUTSTANDING_REPORT_ERROR:
      case LOAD_PURCHASE_INVOICE_BARCODE_ERROR:
      case LOAD_PURCHASE_INVOICE_CATEGORY_ERROR:
      case LOAD_PARTY_VENDOR_ADDRESS_ERROR:
      case LOAD_STOCK_SUMMARY_REPORT_DETAILS_ERROR:
      case CREATE_PURCHASE_INVOICE_PARTIES_CATEGORY_ERROR:
      case CREATE_PARTY_VENDOR_ADDRESS_ERROR:
      case LOAD_PARTIES_TRANSACTION_ERROR:
      case LOAD_REPORTS_DASHBOARD_TRANSACTION_ERROR:
      case LOAD_PURCHASE_REPORT_TOTAL_ERROR:
      case LOAD_STOCK_REPORT_DETAILS_ERROR:
      case LOAD_ITEMS_QUANTITY_REPORT_ERROR:
      case LOAD_TOTAL_REPORT_UNPAID_ERROR:
      case LOAD_TOTAL_REPORT_PAID_ERROR:
      case CREATE_PURCHASE_INVOICE_ERROR:
      case UPDATE_PURCHASE_INVOICE_ERROR:
      case DELETE_PURCHASE_INVOICE_ERROR:
      case LOAD_LEDGER_STATEMENT_REPORT_ERROR:
      case LOAD_SALES_ITEMS_QUANTITY_REPORT_ERROR:
      case LOAD_SALES_FILTER_REPORT_ERROR:
      case LOAD_SALES_SUMMARY_REPORT_ERROR:
      case LOAD_PURCHASE_SUMMARY_REPORT_ERROR:
      case LOAD_PURCHASE_RETURN_SUMMARY_REPORT_ERROR:
      case LOAD_DEBIT_SUMMARY_REPORT_ERROR:
      case LOAD_CREDIT_SUMMARY_REPORT_ERROR:
      case LOAD_PURCHASE_ORDERS_REPORT_ERROR:
      case LOAD_QUOTATION_ESTIMATION_REPORT_ERROR:
      case LOAD_BILL_STATUS_META_DATA_ERROR:
      case LOAD_SALES_RETURN_REPORT_ERROR:
      case LOAD_SALES_RETURN_ITEMS_REPORT_ERROR:
      case LOAD_PROFIT_REPORT_LIST_ERROR:
      case LOAD_HSN_SUMMARY_REPORT_ERROR:
      case LOAD_B2B_INVOICES_REPORT_ERROR:
      case LOAD_DOCUMENT_SUMMARY_REPORT_ERROR:
        draft.loading = false;
        draft.error = error;
        draft.success = false;
        break;

      case LOAD_REPORTS_META_DATA_ERROR:
        draft.error = error;
        draft.success = false;
        break;
      default:
        return state;
    }
  });
};

export default Reducer;
