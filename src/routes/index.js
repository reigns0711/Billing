// import { lazy } from "react";

// // Authentication related pages
// import Login from "../pages/Auth/index";
// import Register from "../pages/Auth/register";
import EmployeeLogin from "../pages/Auth/employeeLogin";
// import Landing from "../pages/Landing/index";
import UserDetails from "../pages/User-Details/index";
// const Landing = lazy(() => import("../pages/Landing/index"));

//Dashboard
import Dashboard from "../pages/Dashboard/index";
import Parties from "../pages/Parties/index";
import AddParties from "../pages/Parties/addParties";
import PartiesSelection from "../pages/Parties/partiesSelection";
import ItemsSelection from "../pages/Items/itemsSelection";
import NotFound from "../pages/NotFoundPage/index";
import CustomerImport from "../pages/Parties/customerImport";
// const Dashboard = lazy(() => import("../pages/Dashboard/index"));

//Items
import Items from "../pages/Items/index";
import ItemInvoiceImport from "../pages/Items/itemImport";
// const Items = lazy(() => import("../pages/Items/index"));

//Settings
import AccountSettings from "../pages/Settings/index";
import ManageBusiness from "../pages/Settings/manage-business";
import ManageUsers from "../pages/Settings/manage-users";
import Reminders from "../pages/Settings/reminders";
import HelpSupport from "../pages/Settings/help-support";

// purchase

import SalesInvoice from "../pages/SalesInvoice/index";
import CreateSalesInvoice from "../pages/SalesInvoice/addSalesInvoice";

// purchase

import Vendor from "../pages/Vendor/index";
import AddVendor from "../pages/Vendor/addVendor";
import Purchase from "../pages/Purchase/index";
import CreatePurchase from "../pages/Purchase/addPurchase";
import PurchaseReturn from "../pages/PurchaseReturn/index";
import CreatePurchaseReturn from "../pages/PurchaseReturn/addPurchaseReturn";
import PurchaseOrders from "../pages/PurchaseOrders/index";
import CreatePurchaseOrders from "../pages/PurchaseOrders/addPurchaseOrders";

import PaymentOut from "../pages/PaymentOut/index";
import CreatePaymentOut from "../pages/PaymentOut/addPaymentOut";
import PaymentIn from "../pages/PaymentIn/index";
import CreatePaymentIn from "../pages/PaymentIn/addPaymentIn";
import DebitNote from "../pages/DebitNote/index";
import CreateDebitNote from "../pages/DebitNote/addDebitNote";

//Account solutions
import CashBank from "../pages/AccountSolutions/cash-bank";
import Expenses from "../pages/AccountSolutions/expenses-home";
import CreateExpenses from "../pages/AccountSolutions/addExpenses";
import ExpenseTransaction from "../pages/AccountSolutions/expense-transaction";
import ExpenseCategory from "../pages/AccountSolutions/expense-category";
// import StockSummaryReport from "../pages/Items/stocksReport";
import VendorSelection from "../pages/Vendor/partiesSelection";
import PurchaseSelection from "../pages/PurchaseOrders/purchaseSelection";
import UserRole from "../pages/Settings/user-role";
import ActivityVouchers from "../pages/Settings/activity-vouchers";
import ExpensesPreview from "../pages/AccountSolutions/expensesPreview";
import PaymentSelection from "../pages/PaymentIn/paymentSelection";
import PaymentOutSelection from "../pages/PaymentOut/paymentSelection";
import SalesInvoiceSelection from "../pages/SalesInvoice/salesInvoiceSelection";
import Reports from "../pages/Reports";
import PurchaseInvoiceSelection from "../pages/Purchase/purchaseSelection";
import SalesReturn from "../pages/SalesReturn";
import CreateSalesReturn from "../pages/SalesReturn/addSalesReturn";
import SalesInvoiceReturn from "../pages/SalesReturn/salesInvoiceReturn";
import SalesReturnImport from "../pages/SalesReturn/salesImport";

//Reports
import StockDetailsReport from "../pages/Reports/stockDetailsReport";
import ItemQuantityReport from "../pages/Reports/itemQtyReport";
import SalesItemsQtyReport from "../pages/Reports/salesItemsQtyReport";
import SalesReturnReport from "../pages/Reports/salesReturnReport";
import SalesReturnItemsReport from "../pages/Reports/salesReturnItemsReport";
import PaymentInReport from "../pages/Reports/paymentInReport";
import PaymentOutReport from "../pages/Reports/paymentOutReport";
import SalesSummaryReport from "../pages/Reports/salesSummaryReport";
import PurchaseSummaryReport from "../pages/Reports/purchaseSummaryReport";
import PurchaseReturnSummaryReport from "../pages/Reports/purchaseReturnSummary";
import PartyWiseOutstanding from "../pages/Reports/partyWiseOutstanding";
import CashInReport from "../pages/Reports/cashInReport";
import ExpensesReport from "../pages/Reports/expensesReport";
import ProfitLossReport from "../pages/Reports/profitLossReport";
import StockSummaryReport from "../pages/Reports/stockSummaryReport";
import QuotationEstimateSelection from "../pages/QuotationEstimate/quotationEstimateSelection";
import CreateQuotationEstimate from "../pages/QuotationEstimate/addQuotationEstimate";
import QuotationEstimate from "../pages/QuotationEstimate";
import PurchaseReturnSelection from "../pages/PurchaseReturn/purchaseSelection";
import PurchaseOrdersSummaryReport from "../pages/Reports/purchaseOrdersSummaryReport";
import QuotationEstimateReport from "../pages/Reports/QuotationEstimateReport";
import CreditNote from "../pages/CreditNote";
import CreditNotePreview from "../pages/CreditNote/creditNotePreview";
import CreateCreditNote from "../pages/CreditNote/createCreditNote";
import DebitNotePreview from "../pages/DebitNote/debitNotePreview";
import LoginNew from "../pages/Auth/login";
import RegisterNew from "../pages/Auth/registerNew";
import CreditSummaryReport from "../pages/Reports/creditSummaryReport";
import DebitSummaryReport from "../pages/Reports/debitSummaryReport";
import Pricing from "../pages/Pricing/pricing";
import B2BInvoicesReport from "../pages/Reports/TaxReports/B2BInvoicesReport";
import HsnSummaryReport from "../pages/Reports/TaxReports/hsnSummaryReport";
import DocumentSummaryReport from "../pages/Reports/TaxReports/documentSummaryReport";
import TaxReport from "../pages/Reports/TaxReports/taxReport";
import CustomerWiseTaxReport from "../pages/Reports/TaxReports/customerWiseTaxReport";
import SalesInvoicesReport from "../pages/Reports/salesReport";
import StockMovementReport from "../pages/Reports/stockMovementReport";
import DayBookReport from "../pages/Reports/AccountReports/dayBookReport";
import LedgerReport from "../pages/Reports/AccountReports/ledgerReport";
import TicketingDetails from "../pages/Ticketing";
import CreateTicket from "../pages/Ticketing/createTicket";
import PrintLayout from "../pages/Settings/print-layout";

//Auth protected routes
const authProtectedRoutes = [
  { path: "/dashboard", exact: true, component: Dashboard },
  { path: "/not-found", exact: true, component: NotFound },
  { path: "/parties", exact: true, component: Parties },
  { path: "/add-parties", exact: true, component: AddParties },
  { path: "/parties/data", exact: true, component: PartiesSelection },
  {
    path: "/parties/import",
    exact: true,
    component: CustomerImport,
  },
  { path: "/items", exact: true, component: Items },
  { path: "/items/data", exact: true, component: ItemsSelection },
  {
    path: "/items/import",
    exact: true,
    component: ItemInvoiceImport,
  },
  // { path: "/stock-summary-report", exact: true, component: StockSummaryReport },
  { path: "/settings/account", exact: true, component: AccountSettings },
  { path: "/settings/manage-business", exact: true, component: ManageBusiness },
  { path: "/settings/user-roles", exact: true, component: UserRole },
  {
    path: "/settings/activity-vouchers",
    exact: true,
    component: ActivityVouchers,
  },
  { path: "/settings/manage-users", exact: true, component: ManageUsers },
  { path: "/settings/print-settings", exact: true, component: PrintLayout },
  { path: "/settings/reminders", exact: true, component: Reminders },
  { path: "/settings/help-support", exact: true, component: HelpSupport },
  //sales

  { path: "/sales-invoice", exact: true, component: SalesInvoice },
  { path: "/create-sales-invoice", exact: true, component: CreateSalesInvoice },
  {
    path: "/sales-invoice/data",
    exact: true,
    component: SalesInvoiceSelection,
  },
  // quotation-estimation
  {
    path: "/quotation-estimation:id?",
    exact: true,
    component: QuotationEstimate,
  },
  {
    path: "/create-quotation-estimation",
    exact: true,
    component: CreateQuotationEstimate,
  },
  {
    path: "/quotation-estimation/data",
    exact: true,
    component: QuotationEstimateSelection,
  },

  //purchase
  { path: "/vendor-supplier", exact: true, component: Vendor },
  { path: "/add-vendor-supplier", exact: true, component: AddVendor },
  { path: "/vendor/data", exact: true, component: VendorSelection },
  { path: "/purchase-invoice", exact: true, component: Purchase },
  { path: "/create-purchase-invoice", exact: true, component: CreatePurchase },
  {
    path: "/purchase-invoice/data",
    exact: true,
    component: PurchaseInvoiceSelection,
  },
  { path: "/purchase-return", exact: true, component: PurchaseReturn },
  {
    path: "/create-purchase-return",
    exact: true,
    component: CreatePurchaseReturn,
  },
  {
    path: "/purchase-return/data",
    exact: true,
    component: PurchaseReturnSelection,
  },
  { path: "/purchase-orders", exact: true, component: PurchaseOrders },
  { path: "/purchase-orders/data", exact: true, component: PurchaseSelection },

  {
    path: "/create-purchase-orders",
    exact: true,
    component: CreatePurchaseOrders,
  },

  { path: "/sales-return", exact: true, component: SalesReturn },

  {
    path: "/create-sales-return",
    exact: true,
    component: CreateSalesReturn,
  },
  {
    path: "/sales-return/data",
    exact: true,
    component: SalesInvoiceReturn,
  },
  {
    path: "/sales-return/import",
    exact: true,
    component: SalesReturnImport,
  },
  { path: "/debit-note", exact: true, component: DebitNote },
  {
    path: "/create-debit-note",
    exact: true,
    component: CreateDebitNote,
  },
  {
    path: "/debit-note/data",
    exact: true,
    component: DebitNotePreview,
  },
  { path: "/credit-note", exact: true, component: CreditNote },
  {
    path: "/credit-note/data",
    exact: true,
    component: CreditNotePreview,
  },
  {
    path: "/create-credit-note",
    exact: true,
    component: CreateCreditNote,
  },
  { path: "/payment-out", exact: true, component: PaymentOut },
  { path: "/payment-out/data", exact: true, component: PaymentOutSelection },
  { path: "/payment-in/data", exact: true, component: PaymentSelection },
  { path: "/create-payment-out", exact: true, component: CreatePaymentOut },
  { path: "/payment-in", exact: true, component: PaymentIn },
  { path: "/create-payment-in", exact: true, component: CreatePaymentIn },

  //CashBank
  { path: "/cash-bank", exact: true, component: CashBank },
  { path: "/expenses", exact: true, component: Expenses },
  { path: "/create-expenses", exact: true, component: CreateExpenses },
  { path: "/expense-transaction", exact: true, component: ExpenseTransaction },
  { path: "/expense-category", exact: true, component: ExpenseCategory },
  { path: "/expenses/data", exact: true, component: ExpensesPreview },

  //Reports

  { path: "/reports-dashboard", exact: true, component: Reports },
  // {
  //   path: "/reports/party-ledger-statement",
  //   exact: true,
  //   component: LedgerStatement,
  // },
  {
    path: "/reports/party-wise-outstanding",
    exact: true,
    component: PartyWiseOutstanding,
  },
  {
    path: "/reports/stock-details-report",
    exact: true,
    component: StockDetailsReport,
  },
  {
    path: "/reports/stock-summary-report",
    exact: true,
    component: StockSummaryReport,
  },
  {
    path: "/reports/item-quantity-report",
    exact: true,
    component: ItemQuantityReport,
  },
  {
    path: "/reports/sales-item-quantity-report",
    exact: true,
    component: SalesItemsQtyReport,
  },
  {
    path: "/reports/sales-invoice-report",
    exact: true,
    component: SalesInvoicesReport,
  },
  {
    path: "/reports/profit-loss-report",
    exact: true,
    component: ProfitLossReport,
  },
  {
    path: "/reports/sales-return-report",
    exact: true,
    component: SalesReturnReport,
  },
  {
    path: "/reports/sales-return-items-report",
    exact: true,
    component: SalesReturnItemsReport,
  },
  {
    path: "/reports/payment-in-report",
    exact: true,
    component: PaymentInReport,
  },
  {
    path: "/reports/payment-out-report",
    exact: true,
    component: PaymentOutReport,
  },
  {
    path: "/reports/sales-summary-report",
    exact: true,
    component: SalesSummaryReport,
  },
  {
    path: "/reports/purchase-summary-report",
    exact: true,
    component: PurchaseSummaryReport,
  },
  {
    path: "/reports/purchase-return-summary-report",
    exact: true,
    component: PurchaseReturnSummaryReport,
  },
  {
    path: "/reports/credit-summary-report",
    exact: true,
    component: CreditSummaryReport,
  },
  {
    path: "/reports/debit-summary-report",
    exact: true,
    component: DebitSummaryReport,
  },
  {
    path: "/reports/purchase-orders-summary-report",
    exact: true,
    component: PurchaseOrdersSummaryReport,
  },
  {
    path: "/reports/quotation-estimate-report",
    exact: true,
    component: QuotationEstimateReport,
  },
  {
    path: "/reports/cash-in-report",
    exact: true,
    component: CashInReport,
  },
  {
    path: "/reports/expenses-report",
    exact: true,
    component: ExpensesReport,
  },
  {
    path: "/reports/b2b-invoices-report",
    exact: true,
    component: B2BInvoicesReport,
  },
  {
    path: "/reports/hsn-summary-report",
    exact: true,
    component: HsnSummaryReport,
  },
  {
    path: "/reports/document-summary-report",
    exact: true,
    component: DocumentSummaryReport,
  },
  {
    path: "/reports/tax-report",
    exact: true,
    component: TaxReport,
  },
  {
    path: "/reports/customer-wise-tax-report",
    exact: true,
    component: CustomerWiseTaxReport,
  },
  {
    path: "/reports/stock-movement-report",
    exact: true,
    component: StockMovementReport,
  },
  {
    path: "/reports/day-book-report",
    exact: true,
    component: DayBookReport,
  },
  {
    path: "/reports/ledger-report",
    exact: true,
    component: LedgerReport,
  },

  //ticketing

  {
    path: "/ticketing",
    exact: true,
    component: TicketingDetails,
  },
  {
    path: "/ticketing/new-ticket",
    exact: true,
    component: CreateTicket,
  },
];

const publicRoutes = [
  // { path: "/logout", component: Logout },
  // { path: "/", exact: true, component: Login },
  { path: "/", exact: true, component: LoginNew },
  // { path: "/", exact: true, component: Landing },
  { path: "/login", component: LoginNew },
  // { path: "/login", component: Login },
  { path: "/employee-login", component: EmployeeLogin },
  { path: "/create-account", component: RegisterNew },
  // { path: "/create-account", component: Register },
  { path: "/user-details", component: UserDetails },
  { path: "/pricing-details", component: Pricing },
  // { path: "/dashboard", component: Dashboard },
  // { path: "/forgot-password", component: ForgetPwd },
  // { path: "/otp-approve", component: OtpApprovePage },
];

export { authProtectedRoutes, publicRoutes };
