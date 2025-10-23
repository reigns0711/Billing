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
  Checkbox,
  Popover,
  Tooltip,
  Typography,
} from "antd";
import "./index.css";
import {
  DownloadOutlined,
  DownOutlined,
  FilterOutlined,
  CloseOutlined
} from "@ant-design/icons";
import { BiCalendar } from "react-icons/bi";
import { useDispatch, useSelector } from "react-redux";
import moment from "moment";
import { isEmpty } from "lodash";
import useMedia from "use-media-antd-query";
import {
  loadBillStatusMetaData,
  loadSalesFiltersReport,
} from "../../store/reports/actions";
import DatePicker from "react-datepicker";
import api from "../../helpers";
import { loadParties } from "../../store/parties/actions";

const SalesInvoicesReport = (props) => {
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
  const [taxFilterApply, setTaxFilterApply] = useState(false);
  const [partyList, setPartyList] = useState([]);
  const [paymentStatus, setPaymentStatus] = useState([]);
  const [paymentMode, setPaymentMode] = useState([]);
  const [invoiceStatus, setInvoiceStatus] = useState([]);
  const [taxType, setTaxType] = useState([]);
  const [gstInNo, setGstInNo] = useState("");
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
    dispatch(loadSalesFiltersReport(stockGetPayload));
    dispatch(loadBillStatusMetaData());
    dispatch(loadParties({ organizationId: organizationId }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // reducer state
  const { sales_filter_report = {}, billStatusMetaData = {} } = useSelector(
    (state) => state.Reports
  );
  const { parties_list = {} } = useSelector((state) => state.Parties);
  const partyOptions =
    parties_list && parties_list.length > 0
      ? parties_list.map((data) => {
          return { value: data._id, label: data.partyName };
        })
      : [];
  console.log(sales_filter_report, "sales_filter_report");
  //header columns
  const HeaderData = [
    {
      key: "salesinvoiceNo",
      title: (
        <p className="header-purchase-invoice font-semibold">Invoice No</p>
      ),
      render: (row, text) => (
        <p
          className="ml-1"
          style={{
            fontFamily: "Poppins",
            fontSize: "12px",
          }}
        >
          {text.salesinvoiceNo && text.salesinvoiceNo}
        </p>
      ),
      dataIndex: "salesinvoiceNo",
      width: 142,
    },
    {
      key: "createdAt",
      title: (
        <p className="header-purchase-invoice font-semibold">Invoice Date</p>
      ),
      dataIndex: "createdAt",
      width: 130,
      // fixed: "left",
      render: (row, text) => (
        <p
          className="ml-1"
          style={{
            fontFamily: "Poppins",
            fontSize: "12px",
          }}
        >
          {text.createdAt && text.createdAt}
        </p>
      ),
      sorter: (a, b) => a.createdAt.length - b.createdAt.length,
    },
    {
      key: "gstIn",
      title: (
        <p className="header-purchase-invoice font-semibold">Customer GSTIN</p>
      ),
      render: (row, text) => (
        <p
          className="ml-1"
          style={{
            fontFamily: "Poppins",
            fontSize: "12px",
          }}
        >
          {text.gstIn && text.gstIn}
        </p>
      ),
      dataIndex: "gstIn",
      width: 150,
    },
    {
      key: "partyName",
      title: (
        <p className="header-purchase-invoice font-semibold">Customer Name</p>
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
      key: "totalAmount",
      title: (
        <p className="header-purchase-invoice font-semibold">Taxable Value</p>
      ),
      render: (row, text) => (
        <p className="flex">
          <p>₹.</p>
          <p
            style={{
              fontFamily: "Poppins",
              fontSize: "12px",
            }}
            className="ml-1 mt-[0.15rem]"
          >
            {text.totalAmount ? text.totalAmount.toLocaleString("en-IN") : 0}
          </p>
        </p>
      ),
      dataIndex: "totalAmount",
      width: 150,
    },
    {
      key: "cgst",
      title: <p className="header-purchase-invoice font-semibold">CGST</p>,
      render: (row, text) => (
        <p className="flex">
          <p>₹.</p>
          <p
            style={{
              fontFamily: "Poppins",
              fontSize: "12px",
            }}
            className="ml-1 mt-[0.15rem]"
          >
            {text.cgst ? text.cgst.toLocaleString("en-IN") : 0}
          </p>
        </p>
      ),
      dataIndex: "cgst",
      width: 120,
    },
    {
      key: "sgst",
      title: <p className="header-purchase-invoice font-semibold">SGST</p>,
      render: (row, text) => (
        <p className="flex">
          <p>₹.</p>
          <p
            style={{
              fontFamily: "Poppins",
              fontSize: "12px",
            }}
            className="ml-1 mt-[0.15rem]"
          >
            {text.sgst ? text.sgst.toLocaleString("en-IN") : 0}
          </p>
        </p>
      ),
      dataIndex: "sgst",
      width: 120,
    },
    {
      key: "igst",
      title: <p className="header-purchase-invoice font-semibold">IGST</p>,
      render: (row, text) => {
        console.log(text, "text data");
        return (
          <p className="flex">
            <p>₹.</p>
            <p
              style={{
                fontFamily: "Poppins",
                fontSize: "12px",
              }}
              className="ml-1 mt-[0.15rem]"
            >
              {text.igst ? text.igst.toLocaleString("en-IN") : 0}
            </p>
          </p>
        );
      },
      dataIndex: "igst",
      width: 120,
    },
    {
      key: "netTotalAmount",
      title: (
        <p className="header-purchase-invoice font-semibold">Total Amount</p>
      ),
      render: (row, text) => (
        <p className="flex">
          <p>₹.</p>
          <p
            style={{
              fontFamily: "Poppins",
              fontSize: "12px",
            }}
            className="ml-1 mt-[0.15rem]"
          >
            {text.netTotalAmount
              ? text.netTotalAmount.toLocaleString("en-IN")
              : 0}
          </p>
        </p>
      ),
      dataIndex: "netTotalAmount",
      width: 145,
    },
    {
      key: "billStatus",
      title: (
        <p className="header-purchase-invoice font-semibold">Payment Status</p>
      ),
      dataIndex: "billStatus",
      width: 155,
    },
    {
      key: "paymentMode",
      title: (
        <p className="header-purchase-invoice font-semibold">Payment Mode</p>
      ),
      dataIndex: "paymentMode",
      render: (row, text) => (
        <p className="flex">
          <p
            className="ml-1 mt-[0.15rem]"
            style={{
              fontFamily: "Poppins",
              fontSize: "12px",
            }}
          >
            {text.paymentMode ? text.paymentMode : "--"}
          </p>
        </p>
      ),
      width: 155,
    },
    {
      key: "invoiceStatus",
      title: (
        <p className="header-purchase-invoice font-semibold">Invoice Status</p>
      ),
      dataIndex: "invoiceStatus",
      width: 155,
    },
  ];

  //optional Columns

  const optionalColumns = [
    {
      key: "dueDate",
      title: <p className="header-purchase-invoice font-semibold">Due Date</p>,
      dataIndex: "dueDate",
      render: (row, text) => (
        <p className="flex">
          <p
            className="ml-1 mt-[0.15rem]"
            style={{
              fontFamily: "Poppins",
              fontSize: "12px",
            }}
          >
            {text.dueDate ? text.dueDate : "--"}
          </p>
        </p>
      ),
      width: 155,
    },
    {
      key: "remarks",
      title: (
        <p className="header-purchase-invoice font-semibold">Remarks / Notes</p>
      ),
      render: (row, text) => (
        <p className="flex">
          <p
            className="ml-1 mt-[0.15rem]"
            style={{
              fontFamily: "Poppins",
              fontSize: "12px",
            }}
          >
            {text.remarks ? text.remarks : "--"}
          </p>
        </p>
      ),
      dataIndex: "remarks",
      width: 155,
    },
  ];
  const [visibleColumns, setVisibleColumns] = useState([]);

  const checkboxOptions = [
    { label: "Due Date", value: "dueDate" },
    { label: "Remarks / Notes", value: "remarks" },
  ];

  const taxFilteredColumns =
    taxFilterApply && taxType && taxType.value === "SGST & CGST"
      ? HeaderData.filter((data) => data.dataIndex !== "igst")
      : taxFilterApply && taxType && taxType.value === "IGST"
      ? HeaderData.filter(
          (data) => data.dataIndex !== "cgst" && data.dataIndex !== "sgst"
        )
      : HeaderData;
  const allColumns = [
    ...taxFilteredColumns,
    ...optionalColumns.filter((col) => visibleColumns.includes(col.dataIndex)),
  ];

  const popoverContent = (
    <Checkbox.Group
      value={visibleColumns}
      onChange={setVisibleColumns}
      style={{ display: "flex", flexDirection: "column", gap: 8 }}
    >
      {checkboxOptions.map((item) => (
        <Checkbox key={item.value} value={item.value}>
          {item.label}
        </Checkbox>
      ))}
    </Checkbox.Group>
  );

  //filters
  const [pageValue, setPageValue] = useState("");
  const [filteredValues, setFilteredValues] = useState("");
  const applyFilters = () => {
    var fromDateFilter = fromDate ? moment(fromDate).format("YYYY-MM-DD") : "";
    var toDateFilter = toDate ? moment(toDate).format("YYYY-MM-DD") : "";
    var partyId =
      !isEmpty(partyList) || partyList.length !== 0 ? partyList : "";
    var paymentStatusValue =
      paymentStatus && paymentStatus.value ? paymentStatus.value : "";
    var paymentModeValue =
      paymentMode && paymentMode.value ? paymentMode.value : "";
    var invoiceStatusValue =
      invoiceStatus && invoiceStatus.value ? invoiceStatus.value : "";
    var taxTypeValue = taxType && taxType.value ? taxType.value : "";
    var gstInNoValue = !isEmpty(gstInNo) ? gstInNo : "";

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
    if (partyId) {
      searchValue.partyId = partyId;
    }
    if (paymentStatusValue) {
      searchValue.billStatus = paymentStatusValue;
    }
    if (paymentModeValue) {
      searchValue.paymentModeId = paymentModeValue;
    }
    if (invoiceStatusValue) {
      searchValue.invoiceStatus = invoiceStatusValue;
    }
    if (taxTypeValue) {
      searchValue.taxType = taxTypeValue;
    }
    if (gstInNoValue) {
      searchValue.gstIn = gstInNoValue;
    }
    const searchFilterValues = Object.keys(searchValue).forEach(
      (data) => !searchValue[data] && delete searchValue[data]
    );
    console.log(searchFilterValues, "searchFilterValues");

    setFilteredValues(searchValue);
    setTableLoading(true);
    dispatch(loadSalesFiltersReport(searchValue));
    setTaxFilterApply(true);
    setTimeout(() => {
      setTableLoading(false);
    }, 2000);
  };

  const [salesInvoiceRows, setSalesInvoiceRows] = useState([
    {
      key: "",
      balanceAmount: "",
      amountreceived: "",
      netTotalAmount: "",
      mobileNo: "",
      salesinvoiceNo: "",
      totalAmount: "",
      totalQty: "",
      createdAt: "",
      purchaseinvoiceNo: "",
      partyName: "",
      igst: "",
      paymentMode: "",
      invoiceStatus: "",
      billStatus: "",
      sgst: "",
      cgst: "",
      gstIn: "",
      _id: "",
    },
  ]);

  console.log(salesInvoiceRows, "salesInvoiceRows");
  console.log(sales_filter_report, "sales_filter_report");

  const salesInvoiceDataTable =
    !isEmpty(sales_filter_report) && sales_filter_report.data.length > 0
      ? sales_filter_report.data.map((data, index) => {
          return {
            key: index + 1,
            balanceAmount: data.balance,
            amountreceived: data.amountreceived,
            netTotalAmount: data.amount,
            mobileNo: data.partyMobileNo ? data.partyMobileNo : "--",
            salesinvoiceNo: data.invoiceNo,
            totalAmount: data.taxableAmount,
            gstIn: data.gstIn,
            totalQty: data.totalQty,
            createdAt: data.date ? moment(data.date).format("DD-MM-YYYY") : "",
            purchaseinvoiceNo: data.purchaseinvoiceNo,
            partyName: data.party,
            igst: data.IGST !== undefined ? data.IGST : "0",
            sgst: data.SGST !== undefined ? data.SGST : "0",
            cgst: data.CGST !== undefined ? data.CGST : "0",
            paymentMode:
              data.paymentMode !== undefined ? data.paymentMode : "--",
            taxAmount:
              data.CGST !== undefined && data.SGST !== undefined
                ? parseFloat(data.SGST + data.CGST)
                : data.IGST !== undefined
                ? data.IGST
                : 0,
            dueDate: data.dueDate
              ? moment(data.dueDate).format("DD-MM-YYYY")
              : "",
            remarks: data.notes ? data.notes : "",
            _id: data._id,
            billStatus: (
              <Badge
                style={{
                  fontFamily: "Poppins",
                }}
                className={
                  data.billStatus === "paid"
                    ? "font-label text-[12px] bg-[#edf6ef] font-semibold capitalize rounded-md text-[#49a563] p-2"
                    : data.billStatus === "partially paid"
                    ? "font-label text-[12px] bg-[#f5f2e5] font-semibold capitalize rounded-md text-[#faad14] p-2"
                    : "font-label text-[12px] bg-[#f1e7e9] font-semibold capitalize rounded-md text-[#d01717] p-2"
                }
              >
                {data.billStatus}
              </Badge>
            ),
            invoiceStatus: (
              <Badge
                style={{
                  fontFamily: "Poppins",
                }}
                className={
                  data.invoiceStatus === "Active"
                    ? "font-label text-[12px] bg-[#edf6ef] font-semibold capitalize rounded-md text-[#49a563] p-2"
                    : "font-label text-[12px] bg-[#f1e7e9] font-semibold capitalize rounded-md text-[#d01717] p-2"
                }
              >
                {data.invoiceStatus}
              </Badge>
            ),
          };
        })
      : [];

  console.log(salesInvoiceDataTable, "salesInvoiceDataTable");

  useEffect(() => {
    if (salesInvoiceDataTable && salesInvoiceDataTable.length > 0) {
      setSalesInvoiceRows(salesInvoiceDataTable);
    } else {
      setSalesInvoiceRows([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sales_filter_report]);

  //paginations
  const handlePagination = (page, pageSize) => {
    const filter = {
      page: page,
      limit: pageSize,
      organizationId: organizationId,
      partyId: filteredValues ? filteredValues.partyId : "",
      gstIn: filteredValues ? filteredValues.gstIn : "",
      paymentModeId: filteredValues ? filteredValues.paymentMode : "",
      billStatus: filteredValues ? filteredValues.paymentStatus : "",
      invoiceStatus: filteredValues ? filteredValues.invoiceStatus : "",
      taxType: filteredValues ? filteredValues.taxType : "",
      fromDate: filteredValues ? filteredValues.fromDate : "",
      toDate: filteredValues ? filteredValues.toDate : "",
    };
    const searchFilterValues = Object.keys(filter).forEach(
      (data) => !filter[data] && delete filter[data]
    );
    console.log(searchFilterValues, "searchFilterValues");
    setPageValue(page);
    dispatch(loadSalesFiltersReport(filter));
    setTableLoading(true);
    setTimeout(() => {
      setTableLoading(false);
    }, 2000);
  };

  //search , print and download
  const [search, setSearch] = useState("");

  const handleSearch = (event) => {
    const filteredRows = salesInvoiceDataTable
      .filter((row) =>
        row.partyName.toLowerCase().includes(event.target.value.toLowerCase())
      )
      .filter((item, index, self) => self.indexOf(item) === index); // Remove duplicates

    setSearch(event.target.value);
    setSalesInvoiceRows(filteredRows);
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
    var partyId =
      !isEmpty(partyList) || partyList.length !== 0 ? partyList : "";
    var gstInNoValue = !isEmpty(gstInNo) ? gstInNo : "";
    var paymentStatusValue =
      paymentStatus && paymentStatus.value ? paymentStatus.value : "";
    var paymentModeValue =
      paymentMode && paymentMode.value ? paymentMode.value : "";
    var invoiceStatusValue =
      invoiceStatus && invoiceStatus.value ? invoiceStatus.value : "";
    var taxTypeValue = taxType && taxType.value ? taxType.value : "";
    let searchValue = {};
    searchValue.organizationId = organizationId;

    if (fromDateFilter) {
      searchValue.fromDate = fromDateFilter;
    }
    if (toDateFilter) {
      searchValue.toDate = toDateFilter;
    }
    if (partyId) {
      searchValue.partyId = partyId;
    }
    if (paymentStatusValue) {
      searchValue.billStatus = paymentStatusValue;
    }
    if (paymentModeValue) {
      searchValue.paymentModeId = paymentModeValue;
    }
    if (invoiceStatusValue) {
      searchValue.invoiceStatus = invoiceStatusValue;
    }
    if (taxTypeValue) {
      searchValue.taxType = taxTypeValue;
    }
    if (gstInNoValue) {
      searchValue.gstIn = gstInNoValue;
    }
    const searchFilterValues = Object.keys(searchValue).forEach(
      (data) => !searchValue[data] && delete searchValue[data]
    );
    console.log(searchFilterValues, "searchFilterValues");

    api
      .post(`/org/salesinvoicesreportexcel`, searchValue)
      .then((response) => {
        const stockReportExcel =
          !isEmpty(response) && response.data.data.length > 0
            ? response.data.data.map((data, index) => {
                return {
                  key: index + 1,
                  balanceAmount: data.balance,
                  amountreceived: data.amountreceived,
                  netTotalAmount:
                    data.amount !== undefined
                      ? parseFloat(data.amount).toFixed(2)
                      : 0,
                  mobileNo: data.partyMobileNo ? data.partyMobileNo : "--",
                  salesinvoiceNo: data.invoiceNo,
                  totalAmount:
                    data.taxableAmount !== undefined
                      ? parseFloat(data.taxableAmount).toFixed(2)
                      : 0,
                  gstIn: data.gstIn,
                  totalQty: data.totalQty,
                  createdAt: data.date
                    ? moment(data.date).format("DD-MM-YYYY")
                    : "",
                  purchaseinvoiceNo: data.purchaseinvoiceNo,
                  partyName: data.party,
                  igst:
                    data.IGST !== undefined
                      ? parseFloat(data.IGST).toFixed(2)
                      : "0",
                  sgst:
                    data.SGST !== undefined
                      ? parseFloat(data.SGST).toFixed(2)
                      : "0",
                  cgst:
                    data.CGST !== undefined
                      ? parseFloat(data.CGST).toFixed(2)
                      : "0",
                  paymentMode:
                    data.paymentMode !== undefined ? data.paymentMode : "--",
                  taxAmount:
                    data.CGST !== undefined && data.SGST !== undefined
                      ? parseFloat(data.SGST + data.CGST)
                      : data.IGST !== undefined
                      ? data.IGST
                      : 0,
                  dueDate: data.dueDate
                    ? moment(data.dueDate).format("DD-MM-YYYY")
                    : "",
                  remarks: data.notes ? data.notes : "",
                  taxableValue: data.taxableAmount ? data.taxableAmount : 0,
                  _id: data._id,
                  billStatus: data.billStatus,
                  invoiceStatus: data.invoiceStatus,
                };
              })
            : [];
        setTimeout(() => {
          let headerData = [
            "S.No, Invoice No, Invoice Date, Customer GSTIN,Customer Name, Taxable Value, CGST, SGST, IGST,Total Amount , Payment Status, Payment Mode,Invoice Status, Due Date, Remarks / Notes",
          ];

          let usersCsv = !isEmpty(stockReportExcel)
            ? stockReportExcel.reduce((acc, user) => {
                const {
                  key,
                  salesinvoiceNo,
                  createdAt,
                  gstIn,
                  partyName,
                  taxableValue,
                  cgst,
                  sgst,
                  igst,
                  totalAmount,
                  paymentStatus,
                  paymentMode,
                  invoiceStatus,
                  dueDate,
                  remarks,
                } = user;
                acc.push([
                  key,
                  salesinvoiceNo,
                  createdAt,
                  gstIn,
                  partyName,
                  taxableValue,
                  cgst,
                  sgst,
                  igst,
                  totalAmount,
                  paymentStatus,
                  paymentMode,
                  invoiceStatus,
                  dueDate,
                  remarks,
                ]);

                return acc;
              }, [])
            : false;

          const usersList =
            !isEmpty(usersCsv) && usersCsv.length > 0 ? usersCsv : [];

          downloadFile({
            data: [...headerData, ...usersList].join("\n"),
            fileName: "SalesInvoicesReport.csv",
            fileType: "text/csv",
          });
          setDownloadLoading(false);
        }, 2500);
        return response.data;
      })
      .catch((error) => {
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
          <title>Sales Invoice Report | Mbook</title>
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
                Sales Invoice Report
              </h1>
            </div>
          </div>
        </Col>
      </Row>
      <Row
        // className={
        //   salesInvoiceRows.length == 0
        //     ? "add-sales-summary-reports-extra-large-device-without-data"
        //     : (windowDimensions.height >= 700 &&
        //         windowDimensions.height <= 767) ||
        //       (windowDimensions.height > 767 && windowDimensions.height < 830)
        //     ? "add-ledger-statment-reports-large-device"
        //     : windowDimensions.height > 830 && windowDimensions.height < 1000
        //     ? "add-ledger-statment-reports-extra-large-device"
        //     : windowDimensions.height > 1000
        //     ? "add-sales-summary-reports-extra-large-device"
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
                Customer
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
                  value={partyList}
                  onChange={(newValue) => setPartyList(newValue)}
                  placeholder="Select Customer"
                  showSearch
                  optionFilterProp="label"
                  filterOption={(input, option) =>
                    (option?.label ?? "")
                      .toLowerCase()
                      .includes(input.toLowerCase())
                  }
                  options={partyOptions}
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
                Gst No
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
                <Input
                  value={gstInNo}
                  onChange={(e) => setGstInNo(e.target.value)}
                  placeholder="Enter Gst No"
                  style={{
                    fontFamily: "Poppins",
                  }}
                  maxLength={15}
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
                  toggleCalendarOnIconClick={true}
                  selected={fromDate}
                  className={dateFieldClasses}
                  // icon={<BiCalendar className={iconCalendarClasses} />}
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
                  style={{
                    fontFamily: "Poppins",
                  }}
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
              className={media == "sm" || media == "xs" ? "mt-2 pr-3" : "pr-3"}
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
                  }}
                ></Skeleton.Input>
              ) : (
                <DatePicker
                  toggleCalendarOnIconClick={true}
                  selected={toDate}
                  className={dateFieldClasses}
                  // icon={<BiCalendar className={iconCalendarClasses} />}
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
                  style={{
                    fontFamily: "Poppins",
                  }}
                  onChange={(date) => setToDate(date)}
                  showIcon
                  placeholderText="Select To Date"
                />
              )}
            </Col>
            <Col
              md={6}
              lg={6}
              sm={24}
              xs={24}
              className={
                media == "sm" || media == "xs" ? "mt-2 pr-3" : "pr-3 mt-6"
              }
            >
              <Typography className="input-label mb-2 text-[14px]">
                Payment Status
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
                  value={paymentStatus}
                  // onChange={(e, options) =>
                  //   setPaymentStatus({
                  //     value: e,
                  //     label:options && options.label,
                  //   })
                  // }
                    onChange={(newValue, option) => {
                    if (!newValue) {
                      setPaymentStatus(undefined);
                    } else {
                      setPaymentStatus({
                        label: option?.label,
                        value: newValue,
                      });
                    }
                  }}
                  placeholder="Select Payment Status"
                  showSearch
                  optionFilterProp="label"
                  filterOption={(input, option) =>
                    (option?.label ?? "")
                      .toLowerCase()
                      .includes(input.toLowerCase())
                  }
                  options={
                    billStatusMetaData
                      ? billStatusMetaData.billStatusOptions
                      : []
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
              className={
                media == "sm" || media == "xs" ? "mt-2 pr-3" : "pr-3 mt-6"
              }
            >
              <Typography className="input-label mb-2 text-[14px]">
                Invoice Status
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
                  value={invoiceStatus}
                  // onChange={(e, options) =>
                  //   setInvoiceStatus({
                  //     value: e,
                  //     label:options && options.label,
                  //   })
                  // }
                  onChange={(newValue, option) => {
                    if (!newValue) {
                      setInvoiceStatus(undefined);
                    } else {
                      setInvoiceStatus({
                        label: option?.label,
                        value: newValue,
                      });
                    }
                  }}
                  placeholder="Select Invoice Status"
                  showSearch
                  optionFilterProp="label"
                  filterOption={(input, option) =>
                    (option?.label ?? "")
                      .toLowerCase()
                      .includes(input.toLowerCase())
                  }
                  options={[
                    {
                      label: "Active",
                      value: 1,
                    },
                    {
                      label: "Draft",
                      value: 3,
                    },
                  ]}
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
              className={
                media == "sm" || media == "xs" ? "mt-2 pr-3" : "pr-5 mt-6"
              }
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
                  value={paymentMode}
                  // onChange={(e, options) =>
                  //   setPaymentMode({
                  //     value: e,
                  //     label:options && options.label,
                  //   })
                  // }
                  onChange={(newValue, option) => {
                    if (!newValue) {
                      setPaymentMode(undefined);
                    } else {
                      setPaymentMode({
                        label: option?.label,
                        value: newValue,
                      });
                    }
                  }}
                  placeholder="Select Payment Mode"
                  showSearch
                  optionFilterProp="label"
                  filterOption={(input, option) =>
                    (option?.label ?? "")
                      .toLowerCase()
                      .includes(input.toLowerCase())
                  }
                  options={
                    billStatusMetaData
                      ? billStatusMetaData.paymentModeOptions
                      : []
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
              className={
                media == "sm" || media == "xs" ? "mt-2 pr-3" : "pr-5 mt-6"
              }
            >
              <Typography className="input-label mb-2 text-[14px]">
                Tax Type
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
                  value={taxType}
                  // onChange={(e, options) =>
                  //   setTaxType({
                  //     value: e,
                  //     label: options && options.label,
                  //   })
                  // }
                  onChange={(newValue, option) => {
                    if (!newValue) {
                      setTaxType(undefined);
                    } else {
                      setTaxType({
                        label: option?.label,
                        value: newValue,
                      });
                    }
                  }}
                  placeholder="Select Tax Type"
                  showSearch
                  optionFilterProp="label"
                  filterOption={(input, option) =>
                    (option?.label ?? "")
                      .toLowerCase()
                      .includes(input.toLowerCase())
                  }
                  options={[
                    {
                      label: "SGST & CGST",
                      value: "SGST & CGST",
                    },
                    {
                      label: "IGST",
                      value: "IGST",
                    },
                  ]}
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
              md={24}
              lg={24}
              sm={24}
              xs={24}
              className={
                media == "sm" || media == "xs"
                  ? "pr-2 w-[100%] mt-6"
                  : "pr-2 mt-6"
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
                      media == "sm" || media == "xs"
                        ? "flex w-[100%]"
                        : "flex mb-3"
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
                        setPartyList([]);
                        setPaymentStatus([]);
                        setPaymentMode([]);
                        setInvoiceStatus([]);
                        setTaxType([]);
                        setGstInNo("");
                        setTableLoading(true);
                        setTaxFilterApply(false);
                        setTimeout(() => {
                          setTableLoading(false);
                        }, 2000);
                        setFilteredValues({
                          page: pageValue,
                          limit: 10,
                          organizationId: organizationId,
                        });
                        dispatch(loadSalesFiltersReport(stockGetPayload));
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
                          placeholder="Search Customer"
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
                      md={8}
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
                    <Col
                      md={8}
                      lg={7}
                      sm={24}
                      xs={24}
                      className="pr-3 sm:pr-3 ml-1 sm:ml-3 cursor-pointer"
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
                          <Popover
                            placement="bottomLeft"
                            trigger={"click"}
                            content={popoverContent}
                          >
                            <Tooltip
                              title="Optional Columns"
                              placement="left"
                              rootClassName="text-[10px]"
                            >
                              <Col
                                md={24}
                                lg={24}
                                sm={24}
                                xs={24}
                                style={{
                                  fontFamily: "Poppins",
                                }}
                              >
                                {" "}
                                <div
                                  style={{
                                    fontFamily: "Poppins",
                                    fontSize: "13px",
                                    pointerEvents: "none",
                                    opacity: 1,
                                  }}
                                  className={
                                    "border h-[32px] rounded-md flex justify-between pl-3 pr-3 pt-1 pb-1 cursor-pointer"
                                  }
                                >
                                  <div className="pr-1 pt-[1px]">
                                    <FilterOutlined className="mr-1" /> Columns
                                  </div>
                                  <DownOutlined className="pt-0" />
                                </div>
                              </Col>
                            </Tooltip>
                          </Popover>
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
                  ? "pt-4 pl-4 purchase-invoice-orders bg-[#ffffff] pb-12 pr-4"
                  : media === "md"
                  ? "mt-[-10px] pl-4 purchase-invoice-orders bg-[#ffffff] pb-12 pr-4"
                  : "pt-1 pl-4 purchase-invoice-orders bg-[#ffffff] pb-[100px] pr-4"
              }
            >
              <Table
                style={{
                  overflow: "hidden",
                }}
                bordered
                columns={allColumns}
                dataSource={
                  salesInvoiceRows &&
                  salesInvoiceRows.length > 0 &&
                  !isEmpty(salesInvoiceRows[0].partyName)
                    ? salesInvoiceRows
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
                    ? salesInvoiceRows.length
                    : sales_filter_report && sales_filter_report.pagination
                    ? sales_filter_report.pagination.totalItems
                    : "",
                  showTotal: (total, pageSize) => {
                    console.log(total, "total");
                    console.log(pageSize, "pageSize");
                    // const rowsPerPage =
                    //   sales_filter_report && sales_filter_report.limit;
                    // const currentPage =
                    //   sales_filter_report && sales_filter_report.page;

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
                          ? salesInvoiceRows.length
                          : sales_filter_report &&
                            sales_filter_report.pagination
                          ? sales_filter_report.pagination.totalItems
                          : total}
                      </p>
                    );
                  },
                }}
                sortDirections={"ascend"}
                loading={tableLoading ? true : false}
                showSorterTooltip={"sorter-icon"}
                className="custom-header-table"
                scroll={{
                  y: "100%",
                  x: salesInvoiceDataTable.length > 0 ? 1125 : "100%",
                }}
              />
            </Col>
          </Row>
        </Col>
      </Row>
    </React.Fragment>
  );
};

SalesInvoicesReport.propTypes = {
  location: PropTypes.any,
  itemId: PropTypes.any,
  organizationId: PropTypes.any,
  partyName: PropTypes.any,
  ledgerLoading: PropTypes.any,
};

export default SalesInvoicesReport;
