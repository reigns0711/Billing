/* eslint eqeqeq: "off" */
import {
  UserOutlined,
  ProductFilled,
  DashboardFilled,
  BankOutlined,
  UsergroupAddOutlined,
  AlertFilled,
  QuestionCircleOutlined,
  ShoppingOutlined,
  PrinterOutlined,
} from "@ant-design/icons";
import { Link } from "react-router-dom";
import "./index.css";
import { MdBusinessCenter, MdMoneyOff, MdKeyboardReturn } from "react-icons/md";
import { TiVendorAndroid } from "react-icons/ti";
import {
  FaSalesforce,
  FaMoneyBill,
  // FaPiggyBank,
  FaMoneyBillAlt,
  FaFileInvoice,
} from "react-icons/fa";
import { FaMoneyCheck, FaMoneyBills, FaTicket } from "react-icons/fa6";
import { LuFileQuestion } from "react-icons/lu";
import { GiTakeMyMoney, GiReturnArrow } from "react-icons/gi";
import { SiMarketo } from "react-icons/si";
// import { authProtectedRoutes } from "../../routes/index";
export const settingsList = [
  {
    key: "Account",
    label: (
      <Link
        to={{
          pathname: "/settings/account",
          state: {
            settingsMode: true,
          },
        }}
        className="h-[100%]"
      >
        Account
      </Link>
    ),
    icon: <UserOutlined />,
  },
  {
    key: "manageBusiness",
    label: (
      <Link
        to={{
          pathname: "/settings/manage-business",
          state: {
            settingsMode: true,
          },
        }}
        className="h-[100%]"
      >
        Manage Business
      </Link>
    ),
    icon: <MdBusinessCenter />,
  },
  {
    key: "manageUsers",
    label: (
      <Link
        to={{
          pathname: "/settings/manage-users",
          state: {
            settingsMode: true,
          },
        }}
        className="h-[100%]"
      >
        Manage Users
      </Link>
    ),
    icon: <UsergroupAddOutlined />,
  },
  {
    key: "printLayout",
    label: (
      <Link
        to={{
          pathname: "/settings/print-settings",
          state: {
            settingsMode: true,
          },
        }}
        className="h-[100%]"
      >
        Print Settings
      </Link>
    ),
    icon: <PrinterOutlined />,
  },
  {
    key: "userRole",
    label: (
      <Link
        to={{
          pathname: "/settings/user-roles",
          state: {
            settingsMode: true,
          },
        }}
        className="h-[100%]"
      >
        User Roles
      </Link>
    ),
    icon: <UsergroupAddOutlined />,
  },
  {
    key: "reminders",
    label: (
      <Link
        to={{
          pathname: "/settings/reminders",
          state: {
            settingsMode: true,
          },
        }}
        className="h-[100%]"
      >
        Reminders
      </Link>
    ),
    icon: <AlertFilled />,
  },
  {
    key: "helpSupport",
    label: (
      <Link
        to={{
          pathname: "/settings/help-support",
          state: {
            settingsMode: true,
          },
        }}
        className="h-[100%]"
      >
        Help & Support
      </Link>
    ),
    icon: <QuestionCircleOutlined />,
  },
  // {
  //   type: "divider",
  // },
];

export const items = [
  {
    key: "general",
    label: "General",
  },
  {
    key: "dashboard",
    label: "Dashboard",
    pathname: "/dashboard",
    // children: [],
    icon: <DashboardFilled />,
  },
  {
    key: "parties",
    label: "Parties",
    pathname: "/parties",
    // children: [],
    icon: <UserOutlined />,
  },
  {
    key: "items",
    label: "Items",
    pathname: "/items",

    // children: [],
    icon: <ProductFilled />,
  },

  {
    key: "sales",
    label: "Sales",
    icon: <FaSalesforce />,
    children: [
      {
        key: "quotationEstimation",
        label: "Quotation/Estimation",
        pathname: "/quotation-estimation",
        icon: <LuFileQuestion />,
      },
      {
        key: "salesInvoices",
        label: "Sales Invoices",
        pathname: "/sales-invoice",
        icon: <FaFileInvoice />,
      },
      {
        key: "salesReturn",
        label: "Sales Return",
        pathname: "/sales-return",
        icon: <GiReturnArrow />,
      },
      {
        key: "paymentIn",
        label: "Payment In",
        pathname: "/payment-in",
        icon: <GiTakeMyMoney />,
      },
      {
        key: "creditNote",
        label: "Credit Note",
        pathname: "/credit-note",
        icon: <FaMoneyBills />,
      },
      // {
      //   key: "deliveryChallan",
      //   label: (
      //     <Link
      //       to={{
      //         pathname: "/delivery-challan",
      //       }}
      //       className="min-h-[100%]"
      //     >
      //       Delivery Challan
      //     </Link>
      //   ),
      //   icon: <TbTruckDelivery />,
      // },
      // {
      //   key: "proformaInvoice",
      //   label: (
      //     <Link
      //       to={{
      //         pathname: "/proforma-invoice",
      //       }}
      //       className="min-h-[100%]"
      //     >
      //       Proforma Invoice
      //     </Link>
      //   ),
      //   icon: <RiBillLine />,
      // },
    ],
  },

  {
    key: "purchase",
    label: "Purchase",
    icon: <ShoppingOutlined />,
    children: [
      {
        key: "vendor",
        label: "Vendor/Supplier",
        pathname: "/vendor-supplier",
        icon: <TiVendorAndroid />,
      },
      {
        key: "purchaseOrders",
        label: "Purchase Orders",
        pathname: "/purchase-orders",
        icon: <SiMarketo />,
      },
      {
        key: "purchaseInvoice",
        label: "Purchase Invoices",
        pathname: "/purchase-invoice",
        icon: <FaMoneyBill />,
      },
      {
        key: "purchaseReturn",
        label: "Purchase Return",
        pathname: "/purchase-return",
        icon: <MdKeyboardReturn />,
      },
      {
        key: "paymentOut",
        label: " Payment Out",
        pathname: "/payment-out",
        icon: <MdMoneyOff />,
      },
      {
        key: "debitNote",
        label: " Debit Note",
        pathname: "/debit-note",
        icon: <FaMoneyCheck />,
      },
    ],
  },
  {
    key: "reports",
    label: "Reports",
    pathname: "/reports-dashboard",
    icon: <BankOutlined />,
  },
  {
    key: "accountingSolutions",
    label: "Accounting Solutions",
  },
  {
    key: "cashBank",
    label: "Cash & Bank",
    pathname: "/cash-bank",
    icon: <BankOutlined />,
  },
  // {
  //   key: "automatedBills",
  //   label: "Automated Bills",
  //   pathname: "/automated-bills",
  //   icon: <FaPiggyBank />,
  // },
  {
    key: "expenses",
    label: "Expenses",
    pathname: "/expenses",
    icon: <FaMoneyBillAlt />,
  },
  {
    key: "support",
    label: "Support",
  },
  {
    key: "ticketing",
    label: "Ticketing",
    pathname: "/ticketing",
    icon: <FaTicket />,
  },
];
export const createPages = [
  {
    value: "salesInvoices",
    label: "Create Sales Invoices",
    pathname: "/create-sales-invoice",
    icon: <FaFileInvoice />,
  },
  {
    value: "salesReturn",
    label: "Create Sales Return",
    pathname: "/create-sales-return",
    icon: <GiReturnArrow />,
  },
  {
    value: "purchaseInvoice",
    label: "Create Purchase Invoice",
    pathname: "/create-purchase-invoice",
    icon: <FaMoneyBill />,
  },
  {
    value: "purchaseOrders",
    label: "Create Purchase Orders",
    pathname: "/create-purchase-orders",
    icon: <SiMarketo />,
  },
  {
    value: "creditNote",
    label: "Create Credit Note",
    pathname: "/create-credit-note",
    icon: <FaMoneyBills />,
  },
  {
    value: "debitNote",
    label: "Create Debit Note",
    pathname: "/create-debit-note",
    icon: <FaMoneyCheck />,
  },
  {
    value: "purchaseReturn",
    label: "Create Purchase return",
    pathname: "/create-purchase-return",
    icon: <MdKeyboardReturn />,
  },
  {
    value: "expenses",
    label: "Create Expenses",
    pathname: "/create-expenses",
    icon: <FaMoneyBillAlt />,
  },
  {
    value: "quotationEstimation",
    label: "Create Quotation",
    pathname: "/create-quotation-estimation",
    icon: <LuFileQuestion />,
  },
  {
    value: "paymentOut",
    label: "Create Payment Out",
    pathname: "/create-payment-out",
    icon: <MdMoneyOff />,
  },
  {
    value: "paymentIn",
    label: "Create Payment In",
    pathname: "/create-payment-in",
    icon: <GiTakeMyMoney />,
  },
];
