/* eslint eqeqeq: "off" */
import React, { useEffect, useState } from "react";
import MetaTags from "react-meta-tags";
import PropTypes from "prop-types";
import {
  Col,
  Row,
  Skeleton,
  Select,
  Table,
  AutoComplete,
  Input,
  Spin,
  Badge,
  Typography,
} from "antd";
import "./index.css";
import { DownloadOutlined, CloseOutlined } from "@ant-design/icons";
import { BiCalendar } from "react-icons/bi";
import { useDispatch, useSelector } from "react-redux";
import moment from "moment";
import { isEmpty } from "lodash";
import useMedia from "use-media-antd-query";
import {
  loadExpensesCategories,
  loadExpensesItemList,
  loadExpensesListRecordsMetaData,
  loadExpensesReportList,
} from "../../store/expenses/actions";
import DatePicker from "react-datepicker";
import api from "../../helpers";
import { toast, ToastContainer } from "react-toastify";

const ExpensesReport = (props) => {
  const dispatch = useDispatch();

  //organisation id from login response
  const userValues = localStorage.getItem("authData");

  const userNameDetails = JSON.parse(userValues);

  const organizationId =
    !isEmpty(userNameDetails) &&
    userNameDetails.user &&
    userNameDetails.user.organizations.length > 0
      ? userNameDetails.user.organizations[0].organizationId
      : "";

  const media = useMedia();

  const stockGetPayload = {
    organizationId: organizationId,
    page: 1,
    limit: 10,
  };

  //initial state values
  const [loading, setLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [itemList, setItemList] = useState([]);
  const [categoryList, setCategoryList] = useState([]);
  const [paymentModeList, setPaymentModeList] = useState([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [downloadLoading, setDownloadLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    setTableLoading(true);
    setTimeout(() => {
      setTableLoading(false);
      setLoading(false);
    }, 2000);
    dispatch(loadExpensesReportList(stockGetPayload));
    dispatch(loadExpensesCategories(stockGetPayload));
    dispatch(loadExpensesItemList(stockGetPayload));
    dispatch(loadExpensesListRecordsMetaData());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // reducer state
  const {
    expenses_report_list = {},
    expenses_categories_list = {},
    expenses_item_list = {},
    expenseMetaData = {},
  } = useSelector((state) => state.Expenses);

  const itemOptions =
    expenses_item_list && expenses_item_list.length > 0
      ? expenses_item_list.map((data) => {
          return { value: data._id, label: data.itemName };
        })
      : [];
  const categoryOptions =
    expenses_categories_list && expenses_categories_list.length > 0
      ? expenses_categories_list.map((data) => {
          return { value: data._id, label: data.expenseName };
        })
      : [];

  //header columns
  const HeaderData = [
    {
      key: "expenseDate",
      title: <p className="header-purchase-invoice font-semibold">Date</p>,
      dataIndex: "expenseDate",
      width: 120,
      // fixed: "left",
      render: (row, text) => (
        <p
          className="ml-1"
          style={{
            fontFamily: "Poppins",
            fontSize: "12px",
          }}
        >
          {text.expenseDate && text.expenseDate}
        </p>
      ),
      sorter: (a, b) => a.expenseDate.length - b.expenseDate.length,
    },
    {
      key: "expenseNo",
      title: (
        <p className="header-purchase-invoice font-semibold">Expense No</p>
      ),
      dataIndex: "expenseNo",
      width: 115,
    },
    {
      key: "expenseItem",
      title: (
        <p className="header-purchase-invoice font-semibold">Expense Items</p>
      ),
      dataIndex: "expenseItem",
      width: 130,
    },
    {
      key: "isexpenseWithGST",
      title: (
        <p className="header-purchase-invoice font-semibold">
          Expense With GST
        </p>
      ),
      dataIndex: "isexpenseWithGST",
      render: (record, text, row) => (
        <Badge
          className={
            text.isexpenseWithGST &&
            text.isexpenseWithGST &&
            text.isexpenseWithGST === true
              ? "bg-[#edf6ef] font-semibold header-sales-invoice rounded-md text-[#49a563] text-[12px] p-2"
              : "bg-[#f1e7e9] font-semibold header-sales-invoice rounded-md text-[#d01717] text-[12px] p-2"
          }
          // onClick={() => paymentInvoiceRoutes(text)}
        >
          {text.isexpenseWithGST && text.isexpenseWithGST === true
            ? "YES"
            : "NO"}
        </Badge>
      ),
      width: 150,
    },
    {
      key: "partyName",
      title: (
        <p className="header-purchase-invoice font-semibold">Party Name</p>
      ),
      render: (row, text) => (
        <p
          className="ml-1"
          style={{
            fontFamily: "Poppins",
            fontSize: "12px",
          }}
        >
          {text.partyName && text.partyName}
        </p>
      ),
      dataIndex: "partyName",
      width: 150,
    },
    {
      key: "categoryName",
      title: <p className="header-purchase-invoice font-semibold">Category</p>,
      dataIndex: "categoryName",
      render: (record, text, row) => (
        <p className="header-purchase-invoice">{text.categoryName}</p>
      ),
      width: 140,
    },
    {
      key: "paymentModeName",
      title: (
        <p className="header-purchase-invoice font-semibold">Payment Mode</p>
      ),
      dataIndex: "paymentModeName",
      render: (record, text, row) => (
        <p className="header-purchase-invoice">{text.paymentModeName}</p>
      ),
      width: 140,
    },
    {
      key: "itemsTotalAmount",
      title: (
        <p className="header-purchase-invoice font-semibold">Item Amount</p>
      ),
      dataIndex: "itemsTotalAmount",
      render: (record, text, row) => (
        <div className="flex">
          <p>{"₹ "}</p>
          <p className="header-purchase-invoice cursor-pointer ml-1">
            {text.itemsTotalAmount &&
              text.itemsTotalAmount.toLocaleString("en-IN")}
          </p>
        </div>
      ),
      width: 130,
    },
    {
      key: "itemsTotalDiscount",
      title: <p className="header-purchase-invoice font-semibold">Discount</p>,
      dataIndex: "itemsTotalDiscount",
      render: (record, text, row) => (
        <div className="flex">
          <p>{"₹ "}</p>
          <p className="header-purchase-invoice cursor-pointer ml-1">
            {text.itemsTotalDiscount &&
              text.itemsTotalDiscount.toLocaleString("en-IN")}
          </p>
        </div>
      ),
      width: 130,
    },
    {
      key: "itemsTotalTax",
      title: (
        <p className="header-purchase-invoice font-semibold">Tax Amount</p>
      ),
      dataIndex: "itemsTotalTax",
      render: (record, text, row) => (
        <div className="flex">
          <p>{"₹ "}</p>
          <p className="header-purchase-invoice cursor-pointer ml-1">
            {text.itemsTotalTax && text.itemsTotalTax.toLocaleString("en-IN")}
          </p>
        </div>
      ),
      width: 130,
    },
    {
      key: "totalAmount",
      title: <p className="header-purchase-invoice font-semibold">Total</p>,
      dataIndex: "totalAmount",
      render: (record, text, row) => (
        <div className="flex">
          <p>{"₹ "}</p>
          <p className="header-purchase-invoice cursor-pointer ml-1">
            {text.totalAmount && text.totalAmount.toLocaleString("en-IN")}
          </p>
        </div>
      ),
      width: 130,
    },
    {
      key: "status",
      title: <p className="header-purchase-invoice font-semibold">Status</p>,
      dataIndex: "status",
      width: 130,
    },
  ];

  //filters
  const [pageValue, setPageValue] = useState("");
  const [filteredValues, setFilteredValues] = useState("");
  const applyFilters = () => {
    var fromDateFilter = fromDate ? moment(fromDate).format("YYYY-MM-DD") : "";
    var toDateFilter = toDate ? moment(toDate).format("YYYY-MM-DD") : "";
    var expenseItemId =
      !isEmpty(itemList) || itemList.length !== 0 ? itemList : "";
    var categoryId =
      !isEmpty(categoryList) || categoryList.length !== 0 ? categoryList : "";
    var paymentModeId =
      !isEmpty(paymentModeList) || paymentModeList.length !== 0
        ? paymentModeList
        : "";
        console.log("Payment Mode ID:", paymentModeId);

    let searchValue = {};
    searchValue.page = pageValue ? pageValue : 1;
    searchValue.limit = 10;
    searchValue.organizationId = organizationId;

    if (fromDateFilter) {
      searchValue.fromDate = fromDateFilter;
    }
    if (toDateFilter) {
      searchValue.toDate = toDateFilter;
    }
    if (categoryId) {
      searchValue.categoryId = categoryId;
    }
    if (expenseItemId) {
      searchValue.expenseItemId = expenseItemId;
    }
    if (paymentModeId) {
      searchValue.paymentModeId = paymentModeId;
    }
    const searchFilterValues = Object.keys(searchValue).forEach(
      (data) => !searchValue[data] && delete searchValue[data]
    );
    console.log(searchFilterValues, "searchFilterValues");

    setFilteredValues(searchValue);
    setTableLoading(true);
    dispatch(loadExpensesReportList(searchValue));
    setTimeout(() => {
      setTableLoading(false);
    }, 2000);
  };

  const [expenseRows, setExpenseRows] = useState([
    {
      expenseDate: "",
      expenseNo: "",
      isexpenseWithGST: "",
      partyName: "",
      expenseItem: "",
      accountName: "",
      additionalCharges: "",
      categoryId: "",
      categoryName: "",
      createdBy: "",
      itemsTotalAmount: "",
      itemsTotalDiscount: "",
      itemsTotalTax: "",
      totalAmount: "",
      notes: "",
      orginalInvoiceNo: "",
      paymentModeId: "",
      paymentModeName: "",
      _id: "",
      status: "",
    },
  ]);

  const expensesDataTable =
    !isEmpty(expenses_report_list) &&
    expenses_report_list.expenseItems.length > 0
      ? expenses_report_list.expenseItems.map((data, index) => {
          return {
            key: index + 1,
            expenseDate: data.expenseDate
              ? moment(data.expenseDate).format("DD-MM-YYYY")
              : "",
            expenseNo: data.expenseNo,
            isexpenseWithGST: data.isexpenseWithGST,
            partyName: data.partyName,
            expenseItem:
              data.expenseItem.length > 0 ? (
                <Badge
                  style={{
                    fontFamily: "Poppins",
                    borderRadius: "40px",
                  }}
                  className={
                    "bg-[#edf6ef] font-semibold capitalize rounded-md text-[#49a563] p-2"
                  }
                >
                  {data.expenseItem.length > 0 ? data.expenseItem.length : 0}
                </Badge>
              ) : (
                ""
              ),
            accountName: data.accountName,
            additionalCharges: data.additionalCharges,
            categoryId: data.categoryId,
            categoryName: data.categoryName,
            createdBy: data.createdBy,
            itemsTotalAmount: data.itemsTotalAmount,
            totalAmount: data.totalAmount,
            itemsTotalDiscount: data.itemsTotalDiscount,
            itemsTotalTax: data.itemsTotalTax,
            notes: data.notes,
            orginalInvoiceNo: data.orginalInvoiceNo,
            paymentModeId: data.paymentModeId,
            paymentModeName: data.paymentModeName,
            _id: data._id,
            status: (
              <Badge
                style={{
                  fontFamily: "Poppins",
                }}
                className={
                  data.status &&
                  data.status.length > 0 &&
                  data.status[0].statusName === "Active"
                    ? "bg-[#edf6ef] font-semibold capitalize rounded-md text-[#49a563] p-2"
                    : "bg-[#f1e7e9] font-semibold capitalize rounded-md text-[#d01717] p-2"
                }
              >
                {data.status &&
                  data.status.length > 0 &&
                  data.status[0].statusName}
              </Badge>
            ),
          };
        })
      : [];

  useEffect(() => {
    if (expensesDataTable && expensesDataTable.length > 0) {
      setExpenseRows(expensesDataTable);
    } else {
      setExpenseRows([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expenses_report_list]);

  //paginations
  const handlePagination = (page, pageSize) => {
    const filter = {
      page: page,
      limit: pageSize,
      organizationId: organizationId,
      paymentModeId: filteredValues ? filteredValues.paymentModeId : "",
      categoryId: filteredValues ? filteredValues.categoryId : "",
      expenseItemId: filteredValues ? filteredValues.expenseItemId : "",
      fromDate: filteredValues ? filteredValues.fromDate : "",
      toDate: filteredValues ? filteredValues.toDate : "",
    };
    const searchFilterValues = Object.keys(filter).forEach(
      (data) => !filter[data] && delete filter[data]
    );
    console.log(searchFilterValues, "searchFilterValues");
    setPageValue(page);
    dispatch(loadExpensesReportList(filter));
    setTableLoading(true);
    setTimeout(() => {
      setTableLoading(false);
    }, 2000);
  };

  //search , print and download
  const [search, setSearch] = useState("");

  const handleSearch = (event) => {
    const filteredRows = expensesDataTable
      .filter((row) =>
        row.categoryName
          .toLowerCase()
          .includes(event.target.value.toLowerCase())
      )
      .filter((item, index, self) => self.indexOf(item) === index); // Remove duplicates

    setSearch(event.target.value);
    setExpenseRows(filteredRows);
    setTableLoading(true);
    setTimeout(() => {
      setTableLoading(false);
    }, 2000);
  };

  //Download functionality

  //Download functionality
  const downloadFile = ({ data, fileName, fileType }) => {
    const blob = new Blob([data], { type: fileType });

    const a = document.createElement("a");
    a.download = fileName;
    a.href = window.URL.createObjectURL(blob);
    const clickEvt = new MouseEvent("click", {
      view: window,
      bubbles: true,
      cancelable: true,
    });
    a.dispatchEvent(clickEvt);
    a.remove();
  };

  const handleDownloadPDF = () => {
    setDownloadLoading(true);
    var fromDateFilter = fromDate ? moment(fromDate).format("YYYY-MM-DD") : "";
    var toDateFilter = toDate ? moment(toDate).format("YYYY-MM-DD") : "";
    var expenseItemId =
      !isEmpty(itemList) || itemList.length !== 0 ? itemList : "";
    var categoryId =
      !isEmpty(categoryList) || categoryList.length !== 0 ? categoryList : "";
    var paymentModeId =
      !isEmpty(paymentModeList) || paymentModeList.length !== 0
        ? paymentModeList
        : "";

    let searchValue = {};
    searchValue.organizationId = organizationId;

    if (fromDateFilter) {
      searchValue.fromDate = fromDateFilter;
    }
    if (toDateFilter) {
      searchValue.toDate = toDateFilter;
    }
    if (expenseItemId) {
      searchValue.expenseItemId = expenseItemId;
    }
    if (categoryId) {
      searchValue.categoryId = categoryId;
    }
    if (paymentModeId) {
      searchValue.paymentModeId = paymentModeId;
    }
    const searchFilterValues = Object.keys(searchValue).forEach(
      (data) => !searchValue[data] && delete searchValue[data]
    );
    console.log(searchFilterValues, "searchFilterValues");

    api
      .post(`/org/getexpensetransactionreport`, searchValue)
      .then((response) => {
        const stockReportExcel =
          !isEmpty(response) && response.data.length > 0
            ? response.data.map((data, index) => {
                return {
                  key: index + 1,
                  expenseDate: data.expenseDate
                    ? moment(data.expenseDate).format("DD-MM-YYYY")
                    : "",
                  expenseNo: data.expenseNo,
                  isexpenseWithGST:
                    data.isexpenseWithGST === true ? "YES" : "NO",
                  partyName: data.partyName,
                  expenseItem:
                    data.expenseItem.length > 0 ? data.expenseItem.length : 0,
                  accountName: data.accountName,
                  additionalCharges: data.additionalCharges,
                  categoryId: data.categoryId,
                  categoryName: data.categoryName,
                  createdBy: data.createdBy,
                  itemsTotalAmount: data.itemsTotalAmount
                    ? parseFloat(data.itemsTotalAmount).toFixed(2)
                    : "0",
                  totalAmount: data.totalAmount
                    ? parseFloat(data.totalAmount).toFixed(2)
                    : "0",
                  itemsTotalDiscount: data.itemsTotalDiscount
                    ? parseFloat(data.itemsTotalDiscount).toFixed(2)
                    : "0",
                  itemsTotalTax: data.itemsTotalTax
                    ? parseFloat(data.itemsTotalTax).toFixed(2)
                    : "0",
                  notes: data.notes,
                  orginalInvoiceNo: data.orginalInvoiceNo,
                  paymentModeId: data.paymentModeId,
                  paymentModeName: data.paymentModeName,
                  _id: data._id,
                  status:
                    data.status &&
                    data.status.length > 0 &&
                    data.status[0].statusName,
                };
              })
            : [];
        setTimeout(() => {
          let headerData = [
            "S.No, Date,Expense No,Expense With Gst,Party Name, Category,Payment Mode, Item Amount, Discount, Tax, Total Amount, Status",
          ];

          let usersCsv = !isEmpty(stockReportExcel)
            ? stockReportExcel.reduce((acc, user) => {
                const {
                  key,
                  expenseDate,
                  expenseNo,
                  isexpenseWithGST,
                  partyName,
                  categoryName,
                  paymentModeName,
                  itemsTotalAmount,
                  itemsTotalDiscount,
                  itemsTotalTax,
                  totalAmount,
                  status,
                } = user;
                acc.push([
                  key,
                  expenseDate,
                  expenseNo,
                  isexpenseWithGST,
                  partyName,
                  paymentModeName,
                  categoryName,
                  itemsTotalAmount,
                  itemsTotalDiscount,
                  itemsTotalTax,
                  totalAmount,
                  status,
                ]);

                return acc;
              }, [])
            : false;

          const usersList =
            !isEmpty(usersCsv) && usersCsv.length > 0 ? usersCsv : [];

          downloadFile({
            data: [...headerData, ...usersList].join("\n"),
            fileName: "ExpensesReport.csv",
            fileType: "text/csv",
          });
          setDownloadLoading(false);
        }, 2500);
        return response.data;
      })
      .catch((error) => {
        const errorMsg =
          (error &&
            error.response &&
            error.response.data &&
            error.response.data.message) ||
          (error &&
            error.response &&
            error.response.data &&
            error.response.data.error);
        toast.error(errorMsg);
        setDownloadLoading(false);
        Promise.reject(error);
      });
  };

  //window height/width
  function getWindowDimensions() {
    const { innerWidth: width, innerHeight: height } = window;
    return {
      width,
      height,
    };
  }

  const [windowDimensions, setWindowDimensions] = useState(
    getWindowDimensions()
  );

  useEffect(() => {
    function handleResize() {
      setWindowDimensions(getWindowDimensions());
    }

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  //date and iconCalendarClasses
  const dateFieldClasses =
    media == "sm"
      ? "organization-label rounded-sm border border-1 h-[40px] w-[200%] mt-2"
      : media == "xs"
      ? "organization-label rounded-sm border border-1 h-[40px] w-[125%] mt-2"
      : media == "lg" || media == "md"
      ? "organization-label rounded-sm border border-1 h-[40px] w-[100%]"
      : windowDimensions.width >= 1200 && windowDimensions.width < 1300
      ? "organization-label rounded-sm border border-1 h-[40px] w-[116%]"
      : windowDimensions.width >= 1300 && windowDimensions.width < 1400
      ? "organization-label rounded-sm border border-1 h-[40px] w-[129%]"
      : windowDimensions.width >= 1400 && windowDimensions.width < 1500
      ? "organization-label rounded-sm border border-1 h-[40px] w-[141%]"
      : windowDimensions.width >= 1500 && windowDimensions.width < 1600
      ? "organization-label rounded-sm border border-1 h-[40px] w-[155%]"
      : windowDimensions.width >= 1600 && windowDimensions.width < 1700
      ? "organization-label rounded-sm border border-1 h-[40px] w-[168%]"
      : windowDimensions.width >= 1700 && windowDimensions.width < 1800
      ? "organization-label rounded-sm border border-1 h-[40px] w-[180%]"
      : windowDimensions.width >= 1800 && windowDimensions.width < 1900
      ? "organization-label rounded-sm border border-1 h-[40px] w-[194%]"
      : windowDimensions.width >= 1900 && windowDimensions.width < 2000
      ? "organization-label rounded-sm border border-1 h-[40px] w-[206%]"
      : windowDimensions.width >= 2000 && windowDimensions.width < 2150
      ? "organization-label rounded-sm border border-1 h-[40px] w-[218%]"
      : windowDimensions.width >= 2100 && windowDimensions.width < 2200
      ? "organization-label rounded-sm border border-1 h-[40px] w-[239%]"
      : windowDimensions.width >= 2200 && windowDimensions.width < 2300
      ? "organization-label rounded-sm border border-1 h-[40px] w-[250%]"
      : windowDimensions.width >= 2300 && windowDimensions.width < 2400
      ? "organization-label rounded-sm border border-1 h-[40px] w-[266%]"
      : windowDimensions.width >= 2400 && windowDimensions.width < 2600
      ? "organization-label rounded-sm border border-1 h-[40px] w-[273%]"
      : windowDimensions.width >= 2600
      ? "organization-label rounded-sm border border-1 h-[40px] w-[303%]"
      : "organization-label rounded-sm border border-1 h-[40px] w-[145%]";

  const iconCalendarClasses =
    media == "sm"
      ? "top-[12px] text-[16px] right-[-173px] text-[#9e9e9e]"
      : media == "xs"
      ? "top-[12px] text-[16px] right-[-30px] text-[#9e9e9e]"
      : media == "md" || media == "lg"
      ? "top-[3px] text-[16px] right-[3px] text-[#9e9e9e]"
      : windowDimensions.width >= 1200 && windowDimensions.width < 1300
      ? "top-[3px] text-[16px] right-[-28px] text-[#9e9e9e]"
      : windowDimensions.width >= 1300 && windowDimensions.width < 1400
      ? "top-[3px] text-[16px] right-[-54px] text-[#9e9e9e]"
      : windowDimensions.width >= 1400 && windowDimensions.width < 1500
      ? "top-[3px] text-[16px] right-[-74px] text-[#9e9e9e]"
      : windowDimensions.width >= 1500 && windowDimensions.width < 1600
      ? "top-[3px] text-[16px] right-[-101px] text-[#9e9e9e]"
      : windowDimensions.width >= 1600 && windowDimensions.width < 1700
      ? "top-[3px] text-[16px] right-[-127px] text-[#9e9e9e]"
      : windowDimensions.width >= 1700 && windowDimensions.width < 1800
      ? "top-[3px] text-[16px] right-[-148px] text-[#9e9e9e]"
      : windowDimensions.width >= 1800 && windowDimensions.width < 1900
      ? "top-[3px] text-[16px] right-[-172px] text-[#9e9e9e]"
      : windowDimensions.width >= 1900 && windowDimensions.width < 2000
      ? "top-[3px] text-[16px] right-[-197px] text-[#9e9e9e]"
      : windowDimensions.width >= 2000 && windowDimensions.width < 2150
      ? "top-[3px] text-[16px] right-[-218px] text-[#9e9e9e]"
      : windowDimensions.width >= 2150 && windowDimensions.width < 2200
      ? "top-[3px] text-[16px] right-[-254px] text-[#9e9e9e]"
      : windowDimensions.width >= 2200 && windowDimensions.width < 2300
      ? "top-[3px] text-[16px] right-[-271px] text-[#9e9e9e]"
      : windowDimensions.width >= 2300 && windowDimensions.width < 2400
      ? "top-[3px] text-[16px] right-[-286px] text-[#9e9e9e]"
      : windowDimensions.width >= 2400 && windowDimensions.width < 2600
      ? "top-[3px] text-[16px] right-[-312px] text-[#9e9e9e]"
      : windowDimensions.width >= 2600
      ? "top-[3px] text-[16px] right-[-370px] text-[#9e9e9e]"
      : "top-[3px] text-[16px] right-[-78px] text-[#9e9e9e]";
  return (
    <React.Fragment>
      <div className="">
        <MetaTags>
          <title>Expenses Report | Mbook</title>
        </MetaTags>
      </div>

      <Row className="border-solid rounded-sm bg-[#ffffff]">
        <Col span={24}>
          <div className="font-poppins border border-b-1 border-x-0 border-t-0 pl-[20px] pr-[20px] mt-2 pb-2">
            <div className="flex">
              <h1
                style={{
                  fontFamily: "Poppins",
                }}
                className="text-[16px] font-semibold"
              >
                Expenses Report
              </h1>
            </div>
          </div>
        </Col>
      </Row>
      <Row
        // className={
        //   expenseRows.length == 0
        //     ? "add-sales-summary-reports-extra-large-device-without-data"
        //     : (windowDimensions.height >= 700 &&
        //         windowDimensions.height <= 767) ||
        //       (windowDimensions.height > 767 && windowDimensions.height < 830)
        //     ? "add-ledger-statment-reports-large-device"
        //     : windowDimensions.height > 830 && windowDimensions.height < 1000
        //     ? "add-ledger-statment-reports-extra-large-device"
        //     : windowDimensions.height >= 1000
        //     ? "add-ledger-barcode-statment-reports-large-device"
        //     : "add-ledger-statment-reports"
        // }
        className="w-[100%]"
      >
        <Col
          md={24}
          lg={24}
          sm={24}
          xs={24}
          className={
            media === "sm" || media === "xs"
              ? "mt-2 pr-4 pl-4 pt-3 pb-2 h-[70%] mb-4 bg-[#ffffff] rounded-md"
              : windowDimensions.height >= 500 && windowDimensions.height <= 700
              ? "mt-2 pr-4 pl-4 pt-3 pb-2 h-[35%] mb-4 bg-[#ffffff] rounded-md"
              : windowDimensions.height >= 700 && windowDimensions.height < 800
              ? "mt-2 pr-4 pl-4 pt-3 pb-2 h-[31%] mb-4 bg-[#ffffff] rounded-md"
              : windowDimensions.height >= 800 && windowDimensions.height < 1000
              ? "mt-2 pr-4 pl-4 pt-3 pb-2 h-[28%] mb-4 bg-[#ffffff] rounded-md"
              : "mt-2 pr-4 pl-4 pt-3 pb-2 h-[22%] mb-4 bg-[#ffffff] rounded-md"
          }
        >
          <Row
            className={
              windowDimensions.height > 700
                ? "pr-2 pl-2 pt-3 rounded-md"
                : "pr-2 pl-2 pt-3 pb-2 rounded-md"
            }
          >
            <Col
              md={6}
              lg={6}
              sm={24}
              xs={24}
              className={media == "sm" || media == "xs" ? "mt-2 pr-3" : "pr-3"}
            >
              <Typography className="input-label mb-2 text-[14px]">
                Item
              </Typography>
              {loading ? (
                <Skeleton.Input
                  style={{
                    width:
                      media == "md"
                        ? "180px"
                        : media == "sm"
                        ? "300px"
                        : "250px",
                    height: "35px",
                  }}
                ></Skeleton.Input>
              ) : (
                <Select
                  allowClear
                  value={itemList}
                  onChange={(newValue) => setItemList(newValue)}
                  placeholder="Select Item"
                  options={itemOptions}
                  style={{
                    fontFamily: "Poppins",
                  }}
                  className={
                    media == "sm"
                      ? "w-[366px] h-[40px]"
                      : media == "xs"
                      ? "w-[230px] h-[40px]"
                      : "w-[100%] h-[40px]"
                  }
                />
              )}
            </Col>
            <Col
              md={6}
              lg={6}
              sm={24}
              xs={24}
              className={media == "sm" || media == "xs" ? "mt-2 pr-3" : "pr-3"}
            >
              <Typography className="input-label mb-2 text-[14px]">
                Category
              </Typography>
              {loading ? (
                <Skeleton.Input
                  style={{
                    width:
                      media == "md"
                        ? "180px"
                        : media == "sm"
                        ? "300px"
                        : "250px",
                    height: "35px",
                  }}
                ></Skeleton.Input>
              ) : (
                <Select
                  allowClear
                  value={categoryList}
                  onChange={(newValue) => setCategoryList(newValue)}
                  placeholder="Select Category"
                  options={categoryOptions}
                  style={{
                    fontFamily: "Poppins",
                  }}
                  className={
                    media == "sm"
                      ? "w-[366px] h-[40px]"
                      : media == "xs"
                      ? "w-[230px] h-[40px]"
                      : "w-[100%] h-[40px]"
                  }
                />
              )}
            </Col>
            <Col
              md={6}
              lg={6}
              sm={24}
              xs={24}
              className={media == "sm" || media == "xs" ? "mt-2 pr-3" : "pr-3"}
            >
              <Typography className="input-label mb-2 text-[14px]">
                Payment Mode
              </Typography>
              {loading ? (
                <Skeleton.Input
                  style={{
                    width:
                      media == "md"
                        ? "180px"
                        : media == "sm"
                        ? "300px"
                        : "250px",
                    height: "35px",
                  }}
                ></Skeleton.Input>
              ) : (
                <Select
                  allowClear
                  value={paymentModeList}
                  onChange={(newValue) => setPaymentModeList(newValue)}
                  placeholder="Select Payment Mode"
                  options={
                    expenseMetaData ? expenseMetaData.paymentModeOptions : []
                  }
                  style={{
                    fontFamily: "Poppins",
                  }}
                  className={
                    media == "sm"
                      ? "w-[366px] h-[40px]"
                      : media == "xs"
                      ? "w-[230px] h-[40px]"
                      : "w-[100%] h-[40px]"
                  }
                />
              )}
            </Col>
            <Col
              md={6}
              lg={6}
              sm={24}
              xs={24}
              className={media == "sm" || media == "xs" ? "mt-2 pr-3" : "pr-3"}
            >
              <Typography className="input-label mb-2 text-[14px]">
                From Date
              </Typography>
              {loading ? (
                <Skeleton.Input
                  style={{
                    width:
                      media == "md"
                        ? "180px"
                        : media == "sm"
                        ? "300px"
                        : "250px",
                    height: "35px",
                    marginBottom: media == "sm" || media == "xs" ? "5px" : "",
                  }}
                ></Skeleton.Input>
              ) : (
                <DatePicker
                  selected={fromDate}
                  toggleCalendarOnIconClick={true}
                  style={{
                    fontFamily: "Poppins",
                  }}
                  className={dateFieldClasses}
                  icon={
                    fromDate ? (
                      <CloseOutlined
                        className={iconCalendarClasses}
                        onClick={(e) => {
                          e.stopPropagation(); // Prevent datepicker from opening
                          setFromDate(null); // Clear the date (use null for DatePicker)
                        }}
                      />
                    ) : (
                      <BiCalendar className={iconCalendarClasses} />
                    )
                  }
                  onChange={(date) => setFromDate(date)}
                  popperClassName={"z-10 ml-3"}
                  showIcon
                  placeholderText="Select From Date"
                />
              )}
            </Col>
            <Col
              md={6}
              lg={6}
              sm={24}
              xs={24}
              className={
                media == "sm" || media == "xs" ? "mt-3 pr-3" : "pr-3 mt-4"
              }
            >
              <Typography className="input-label mb-2 text-[14px]">
                To Date
              </Typography>
              {loading ? (
                <Skeleton.Input
                  style={{
                    width:
                      media == "md"
                        ? "180px"
                        : media == "sm"
                        ? "300px"
                        : "250px",
                    height: "35px",
                    marginBottom: media == "sm" || media == "xs" ? "5px" : "",
                    marginTop: media == "sm" || media == "xs" ? "5px" : "10px",
                  }}
                ></Skeleton.Input>
              ) : (
                <DatePicker
                  selected={toDate}
                  toggleCalendarOnIconClick={true}
                  style={{
                    fontFamily: "Poppins",
                  }}
                  popperClassName={"z-10 ml-3"}
                  onChange={(date) => setToDate(date)}
                  className={dateFieldClasses}
                  icon={
                    toDate ? (
                      <CloseOutlined
                        className={iconCalendarClasses}
                        onClick={(e) => {
                          e.stopPropagation(); // Prevent datepicker from opening
                          setToDate(null); // Clear the date (use null for DatePicker)
                        }}
                      />
                    ) : (
                      <BiCalendar className={iconCalendarClasses} />
                    )
                  }
                  showIcon
                  placeholderText="Select To Date"
                />
              )}
            </Col>
            <Col
              md={24}
              lg={24}
              sm={24}
              xs={24}
              className={
                media == "sm" || media == "xs"
                  ? "pr-2 w-[100%] mt-3"
                  : "pr-2 mt-3"
              }
            >
              <Row
                className={
                  media == "sm" || media == "xs" ? "flex" : "flex justify-end"
                }
              >
                {/* <Col
                  md={12}
                  lg={12}
                  sm={24}
                  xs={24}
                  className="pl-0 md:pl-10 lg:pl-10 xl:pl-10"
                > */}
                {loading ? (
                  <Skeleton.Input
                    style={{
                      width:
                        media == "md"
                          ? "180px"
                          : media == "sm"
                          ? "300px"
                          : "250px",
                      height: "35px",
                    }}
                  ></Skeleton.Input>
                ) : (
                  <div
                    className={
                      media == "sm" || media == "xs" ? "flex w-[100%]" : "flex"
                    }
                  >
                    <div
                      style={{
                        fontFamily: "Poppins",
                        fontSize: "13px",
                      }}
                      onClick={() => {
                        setFromDate("");
                        setToDate("");
                        setItemList([]);
                        setPaymentModeList([]);
                        setCategoryList([]);
                        setTableLoading(true);
                        setTimeout(() => {
                          setTableLoading(false);
                        }, 2000);
                        setFilteredValues({
                          page: pageValue,
                          limit: 10,
                          organizationId: organizationId,
                        });
                        dispatch(loadExpensesReportList(stockGetPayload));
                      }}
                      className={
                        media == "sm" || media == "xs"
                          ? "cursor-pointer ml-0 text-[#ffffff] text-center rounded-md pt-2 pb-2 pl-5 pr-5 mr-2 bg-[#e74c3c] hover hover:bg-[red]"
                          : "cursor-pointer ml-5 text-[#ffffff] text-center rounded-md pt-2 pb-2 pl-5 pr-5 mr-2 bg-[#e74c3c] hover hover:bg-[red]"
                      }
                    >
                      Reset
                    </div>
                    <div
                      style={{
                        fontFamily: "Poppins",
                        fontSize: "13px",
                      }}
                      onClick={() => applyFilters()}
                      className="cursor-pointer ml-1 text-[#ffffff] text-center rounded-md pt-2 pb-2 pl-5 pr-5 bg-[#12b76ae0] hover hover:bg-[green]"
                    >
                      Filter
                    </div>
                  </div>
                )}
                {/* </Col> */}
              </Row>
            </Col>
          </Row>
        </Col>
        {/* print, download section */}
        <Col
          md={24}
          lg={24}
          sm={24}
          xs={24}
          className={
            windowDimensions.height >= 500 && windowDimensions.height < 700
              ? "bg-[#ffffff] rounded-md h-[90vh]"
              : windowDimensions.height > 700 && windowDimensions.height < 800
              ? "mt-[5px] h-[100%] bg-[#ffffff] rounded-md"
              : windowDimensions.height >= 800
              ? "mt-[5px] h-[100%] bg-[#ffffff] rounded-md"
              : "bg-[#ffffff] rounded-md"
          }
        >
          <Row className="flex flex-col">
            <Col md={24} lg={24} sm={24} xs={24} className="mt-4 mb-3 pb-5">
              <Row className="flex justify-between">
                <Col
                  md={10}
                  lg={10}
                  sm={18}
                  xs={18}
                  className="pr-3 lg:pr-0 md:pr-0 pl-4"
                >
                  {loading ? (
                    <Skeleton.Input
                      style={{
                        width:
                          media == "md"
                            ? "180px"
                            : media == "sm"
                            ? "300px"
                            : "180px",
                        height: "35px",
                      }}
                    ></Skeleton.Input>
                  ) : (
                    <div className="w-[100%] lg:w-[65%] md:w-[65%]">
                      <AutoComplete
                        style={{
                          marginRight: "10px",
                          fontSize: "11px",
                        }}
                        // onClick={() => setSearchOpen(false)}
                        className="w-[100%]"
                      >
                        <Input.Search
                          size="middle"
                          placeholder="Search Category"
                          style={{
                            fontFamily: "Poppins",
                            // minHeight: "35px",
                            fontSize: "11px",
                          }}
                          name="search"
                          value={search}
                          onChange={(e) => handleSearch(e)}
                        />
                      </AutoComplete>
                    </div>
                  )}
                </Col>
                <Col md={14} lg={14} sm={18} xs={18} className="pr-1">
                  <Row className="flex justify-end">
                    <Col
                      md={7}
                      lg={7}
                      sm={24}
                      xs={24}
                      className="pr-3 sm:pr-3 ml-3 sm:ml-3 mt-3 lg:mt-0 md:mt-0 lg:ml-10 md:ml-10"
                    >
                      {loading ? (
                        <Skeleton.Input
                          style={{
                            width:
                              media == "md"
                                ? "180px"
                                : media == "sm"
                                ? "300px"
                                : "180px",
                            paddingRight: media == "md" ? "20px" : "14px",
                            marginLeft:
                              media == "sm" || media == "xs" ? "20px" : "0px",
                            height: "35px",
                          }}
                        ></Skeleton.Input>
                      ) : (
                        <Row>
                          <Col
                            md={24}
                            lg={24}
                            sm={24}
                            xs={24}
                            onClick={handleDownloadPDF}
                            className={
                              media == "sm" || media == "xs"
                                ? "cursor-pointer border pt-[5px] pb-[5px] ml-3 mr-2 rounded-md border-1"
                                : // ? "cursor-pointer border pt-[5px] pb-[5px] ml-3 mr-2 rounded-md border-1"
                                  "cursor-pointer border pt-[5px] pb-[5px] rounded-md border-1"
                              // : "cursor-pointer border pt-[5px] pb-[5px] sm:pl-[5px] md:pl-[10px] pl-[5px] lg:pl-[40px] xl:pl-[40px] xxl:pl-[40px] pr-[30px] rounded-md border-1"
                            }
                            style={{
                              fontFamily: "Poppins",
                            }}
                          >
                            {downloadLoading ? (
                              <p className="flex">
                                {" "}
                                <Spin className="mr-2" /> Downloading
                              </p>
                            ) : (
                              <p
                                className={
                                  media == "sm" || media == "xs"
                                    ? "flex justify-center"
                                    : "flex justify-center"
                                }
                              >
                                <DownloadOutlined className="text-[16px] mr-3" />{" "}
                                Download
                              </p>
                            )}
                          </Col>
                        </Row>
                      )}
                    </Col>
                  </Row>
                </Col>
              </Row>
            </Col>

            <Col
              span={24}
              className={
                media === "xxl"
                  ? "pt-8 pl-4 purchase-invoice-orders pb-12 pr-4"
                  : media === "md"
                  ? "mt-[-10px] pl-4 purchase-invoice-orders pb-12 pr-4"
                  : "pt-1 pl-4 purchase-invoice-orders pb-12 pr-4"
              }
            >
              <Table
                style={{
                  overflow: "hidden",
                }}
                className="custom-header-table"
                bordered
                columns={HeaderData}
                dataSource={
                  expenseRows &&
                  expenseRows.length > 0 &&
                  expenseRows[0].expenseNo !== ""
                    ? expenseRows
                    : []
                }
                rowClassName={"p-0"}
                expandable={{
                  // expandedRowRender: expandedRowRender,
                  defaultExpandAllRows: false,
                  // expandIconColumnIndex: 5,
                }}
                pagination={{
                  defaultPageSize: 10,
                  showSizeChanger: true,
                  // onShowSizeChange: (e) => console.log(e, "page limit"),
                  pageSizeOptions: ["5", "10", "20", "30"],
                  onChange: (page, pageSize) =>
                    handlePagination(page, pageSize),
                  // page
                  total: !isEmpty(search)
                    ? expenseRows.length
                    : expenses_report_list && expenses_report_list.totalItems
                    ? expenses_report_list.totalItems
                    : "",
                  showTotal: (total, pageSize) => {
                    const indexOfLastRow =
                      pageSize && pageSize.length > 0 && pageSize[1];
                    const indexOfFirstRow =
                      pageSize && pageSize.length > 0 && pageSize[0];
                    // const currentRows = data.slice(
                    //   indexOfFirstRow - 1,
                    //   indexOfLastRow
                    // );
                    return (
                      <p
                        style={{
                          fontFamily: "Poppins",
                          fontSize: "12px",
                        }}
                      >
                        Showing rows {indexOfFirstRow} to {indexOfLastRow} of{" "}
                        {!isEmpty(search)
                          ? expenseRows.length
                          : expenses_report_list &&
                            expenses_report_list.totalItems
                          ? expenses_report_list.totalItems
                          : total}
                      </p>
                    );
                  },
                }}
                sortDirections={"ascend"}
                loading={tableLoading ? true : false}
                showSorterTooltip={"sorter-icon"}
                scroll={{
                  y: "100%",
                  x: expensesDataTable.length > 0 ? 825 : "100%",
                }}
              />
            </Col>
          </Row>
        </Col>
      </Row>
      <ToastContainer
        position="top-right"
        autoClose={2000}
        hideProgressBar={false}
        newestOnTop={false}
        // closeOnClick
        rtl={false}
        // pauseOnFocusLoss
        // draggable
        style={{
          fontSize: "12px",
        }}
        // pauseOnHover
        theme="dark"
      />
    </React.Fragment>
  );
};

ExpensesReport.propTypes = {
  location: PropTypes.any,
  itemId: PropTypes.any,
  organizationId: PropTypes.any,
  partyName: PropTypes.any,
  ledgerLoading: PropTypes.any,
};

export default ExpensesReport;
