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
  Tooltip,
  Popover,
  Typography,
} from "antd";
import "./index.css";
import {
  DownloadOutlined,
  DownOutlined,
  FilterOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import { BiCalendar } from "react-icons/bi";
import { useDispatch, useSelector } from "react-redux";
import moment from "moment";
import { isEmpty } from "lodash";
import useMedia from "use-media-antd-query";
import {
  loadBillStatusMetaData,
  loadSalesSummaryReport,
} from "../../store/reports/actions";
import DatePicker from "react-datepicker";
import api from "../../helpers";
import { loadParties } from "../../store/parties/actions";

const SalesSummaryReport = (props) => {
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
  const [partyList, setPartyList] = useState([]);
  // const [billStatusList, setBillStatusList] = useState([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [paymentMode, setPaymentMode] = useState([]);
  const [invoiceStatus, setInvoiceStatus] = useState([]);
  const [downloadLoading, setDownloadLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    setTableLoading(true);
    setTimeout(() => {
      setTableLoading(false);
      setLoading(false);
    }, 2000);
    dispatch(loadSalesSummaryReport(stockGetPayload));
    dispatch(loadBillStatusMetaData());
    dispatch(loadParties({ organizationId: organizationId }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // reducer state
  const { sales_summary_report = {}, billStatusMetaData = {} } = useSelector(
    (state) => state.Reports
  );
  const { parties_list = {} } = useSelector((state) => state.Parties);

  const partyOptions =
    parties_list && parties_list.length > 0
      ? parties_list.map((data) => {
          return { value: data._id, label: data.partyName };
        })
      : [];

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
      title: <p className="header-purchase-invoice font-semibold">Date</p>,
      dataIndex: "createdAt",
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
          {text.createdAt && text.createdAt}
        </p>
      ),
      sorter: (a, b) => a.createdAt.length - b.createdAt.length,
    },
    // {
    //   key: "purchaseinvoiceNo",
    //   title: (
    //     <p className="header-purchase-invoice font-semibold">Invoice No</p>
    //   ),
    //   dataIndex: "purchaseinvoiceNo",
    //   width: 120,
    // },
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
      key: "gstIn",
      title: <p className="header-purchase-invoice font-semibold">GSTIN</p>,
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
    // {
    //   key: "mobileNo",
    //   title: <p className="header-purchase-invoice font-semibold">Mobile</p>,
    //   dataIndex: "mobileNo",
    //   render: (row, text) => (
    //     <p
    //       className="ml-1"
    //       style={{
    //         fontFamily: "Poppins",
    //         fontSize: "12px",
    //       }}
    //     >
    //       {text.mobileNo && text.mobileNo}
    //     </p>
    //   ),
    //   width: 120,
    // },

    {
      key: "totalAmount",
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
            {text.totalAmount ? text.totalAmount.toLocaleString("en-IN") : 0}
          </p>
        </p>
      ),
      dataIndex: "totalAmount",
      width: 150,
    },
    {
      key: "taxAmount",
      title: (
        <p className="header-purchase-invoice font-semibold">Tax Amount</p>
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
            {text.taxAmount ? text.taxAmount.toLocaleString("en-IN") : 0}
          </p>
        </p>
      ),
      dataIndex: "taxAmount",
      width: 145,
    },
    {
      key: "netTotalAmount",
      title: (
        <p className="header-purchase-invoice font-semibold">Net Amount</p>
      ),
      render: (row, text) => (
        <p className="flex">
          <p>₹.</p>
          <p
            className="ml-1 mt-[0.15rem]"
            style={{
              fontFamily: "Poppins",
              fontSize: "12px",
            }}
          >
            {text.netTotalAmount
              ? text.netTotalAmount.toLocaleString("en-IN")
              : 0}
          </p>
        </p>
      ),
      dataIndex: "netTotalAmount",
      width: 135,
    },
    // {
    //   key: "billStatus",
    //   title: (
    //     <p className="header-purchase-invoice font-semibold">Bill Status</p>
    //   ),
    //   dataIndex: "billStatus",
    //   width: 135,
    // },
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
      key: "invoiceStatus",
      title: (
        <p className="header-purchase-invoice font-semibold">Invoice Status</p>
      ),
      dataIndex: "invoiceStatus",
      width: 155,
    },
    // {
    //   key: "remarks",
    //   title: (
    //     <p className="header-purchase-invoice font-semibold">Remarks / Notes</p>
    //   ),
    //   dataIndex: "remarks",
    //   width: 155,
    // },
  ];

  //optional Columns

  const optionalColumns = [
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
  // const handleCheckboxChange = (checkedValues) => {
  //   setVisibleColumns(checkedValues);
  // };
  const checkboxOptions = [
    { label: "Due Date", value: "dueDate" },
    { label: "Remarks / Notes", value: "remarks" },
  ];
  const allColumns = [
    ...HeaderData,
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
    // var billStatus =
    //   !isEmpty(billStatusList) || billStatusList.length !== 0
    //     ? billStatusList
    //     : "";
    var paymentModeValue =
      paymentMode && paymentMode.value ? paymentMode.value : "";
    var invoiceStatusValue =
      invoiceStatus && invoiceStatus.value ? invoiceStatus.value : "";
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
    if (paymentModeValue) {
      searchValue.paymentModeId = paymentModeValue;
    }
    if (invoiceStatusValue) {
      searchValue.invoiceStatus = invoiceStatusValue;
    }
    // if (billStatus) {
    //   searchValue.billStatus = billStatus;
    // }
    const searchFilterValues = Object.keys(searchValue).forEach(
      (data) => !searchValue[data] && delete searchValue[data]
    );
    console.log(searchFilterValues, "searchFilterValues");

    setFilteredValues(searchValue);
    setTableLoading(true);
    dispatch(loadSalesSummaryReport(searchValue));
    setTimeout(() => {
      setTableLoading(false);
    }, 2000);
  };

  const [salesSummaryRows, setSalesSummaryRows] = useState([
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
      paymentMode: "",
      taxAmount: "",
      billStatus: "",
      invoiceStatus: "",
      dueDate: "",
      remarks: "",
      gstIn: "",
      _id: "",
    },
  ]);

  const salesSummaryDataTable =
    !isEmpty(sales_summary_report) && sales_summary_report.data.length > 0
      ? sales_summary_report.data.map((data, index) => {
          return {
            key: index + 1,
            balanceAmount: data.balance,
            gstIn: data.gstIn,
            amountreceived: data.amountreceived,
            netTotalAmount: data.amount,
            mobileNo: data.partyMobileNo ? data.partyMobileNo : "--",
            salesinvoiceNo: data.invoiceNo,
            totalAmount: data.taxableAmount,
            totalQty: data.totalQty,
            taxAmount:
              data.CGST !== undefined && data.SGST !== undefined
                ? parseFloat(data.SGST + data.CGST)
                : data.IGST !== undefined
                ? data.IGST
                : 0,
            createdAt: data.date ? moment(data.date).format("DD-MM-YYYY") : "",
            dueDate: data.dueDate
              ? moment(data.dueDate).format("DD-MM-YYYY")
              : "",
            remarks: data.notes ? data.notes : "",
            purchaseinvoiceNo: data.purchaseinvoiceNo,
            paymentMode:
              data.paymentMode !== undefined ? data.paymentMode : "--",
            partyName: data.party,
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

  console.log(salesSummaryDataTable, "salesSummaryDataTable");

  useEffect(() => {
    if (salesSummaryDataTable && salesSummaryDataTable.length > 0) {
      setSalesSummaryRows(salesSummaryDataTable);
    } else {
      setSalesSummaryRows([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sales_summary_report]);

  //paginations
  const handlePagination = (page, pageSize) => {
    const filter = {
      page: page,
      limit: pageSize,
      organizationId: organizationId,
      partyId: filteredValues ? filteredValues.partyId : "",
      // billStatus: filteredValues ? filteredValues.billStatus : "",
      paymentModeId: filteredValues ? filteredValues.paymentModeId : "",
      invoiceStatus: filteredValues ? filteredValues.invoiceStatus : "",
      fromDate: filteredValues ? filteredValues.fromDate : "",
      toDate: filteredValues ? filteredValues.toDate : "",
    };
    const searchFilterValues = Object.keys(filter).forEach(
      (data) => !filter[data] && delete filter[data]
    );
    console.log(searchFilterValues, "searchFilterValues");
    setPageValue(page);
    dispatch(loadSalesSummaryReport(filter));
    setTableLoading(true);
    setTimeout(() => {
      setTableLoading(false);
    }, 2000);
  };

  //search , print and download
  const [search, setSearch] = useState("");

  const handleSearch = (event) => {
    // const filteredRows = salesSummaryDataTable
    //   .filter((row) =>
    //     row.partyName.toLowerCase().includes(event.target.value.toLowerCase())
    //   )
    //   .filter((item, index, self) => self.indexOf(item) === index); // Remove duplicates
    const filteredRows = salesSummaryDataTable.filter(
      (row) =>
        Object.values(row).some((data) =>
          String(data).toLowerCase().includes(event.target.value.toLowerCase())
        )
      // row.productName.toLowerCase().includes(event.target.value.toLowerCase())
    );
    setSearch(event.target.value);
    setSalesSummaryRows(filteredRows);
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
    var paymentModeValue =
      paymentMode && paymentMode.value ? paymentMode.value : "";
    var invoiceStatusValue =
      invoiceStatus && invoiceStatus.value ? invoiceStatus.value : "";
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
    if (paymentModeValue) {
      searchValue.paymentModeId = paymentModeValue;
    }
    if (invoiceStatusValue) {
      searchValue.billStatus = invoiceStatusValue;
    }
    const searchFilterValues = Object.keys(searchValue).forEach(
      (data) => !searchValue[data] && delete searchValue[data]
    );
    console.log(searchFilterValues, "searchFilterValues");

    api
      .post(`/org/getsalessummaryreportexcel`, searchValue)
      .then((response) => {
        const stockReportExcel =
          !isEmpty(response) && response.data.data.length > 0
            ? response.data.data.map((data, index) => {
                return {
                  key: index + 1,
                  balanceAmount: data.balance,
                  gstIn: data.gstIn,
                  amountreceived: data.amountreceived,
                  netTotalAmount:
                    data.amount !== undefined
                      ? parseFloat(data.amount).toFixed(2)
                      : "--",
                  mobileNo: data.partyMobileNo ? data.partyMobileNo : "--",
                  salesinvoiceNo: data.invoiceNo,
                  totalAmount:
                    data.taxableAmount !== undefined
                      ? parseFloat(data.taxableAmount).toFixed(2)
                      : "--",
                  totalQty: data.totalQty,
                  taxAmount:
                    data.CGST !== undefined && data.SGST !== undefined
                      ? parseFloat(data.SGST + data.CGST).toFixed(2)
                      : data.IGST !== undefined
                      ? parseFloat(data.IGST).toFixed(2)
                      : 0,
                  createdAt: data.date
                    ? moment(data.date).format("DD-MM-YYYY")
                    : "",
                  dueDate: data.dueDate
                    ? moment(data.dueDate).format("DD-MM-YYYY")
                    : "",
                  remarks: data.notes ? data.notes : "",
                  purchaseinvoiceNo: data.purchaseinvoiceNo,
                  paymentMode:
                    data.paymentMode !== undefined ? data.paymentMode : "--",
                  billStatus: data.billStatus,
                  invoiceStatus: data.invoiceStatus,
                  partyName: data.party,
                  _id: data._id,
                };
              })
            : [];
        setTimeout(() => {
          let headerData = [
            "S.No,Invoice No, Invoice Date,Customer Name,GSTIN, Total Amount, Tax Amount, Net Amount, Payment Status,Payment Mode, Due Date,Invoice Status, Remarks / Notes",
          ];

          let usersCsv = !isEmpty(stockReportExcel)
            ? stockReportExcel.reduce((acc, user) => {
                const {
                  key,
                  salesinvoiceNo,
                  createdAt,
                  partyName,
                  gstIn,
                  totalAmount,
                  taxAmount,
                  netTotalAmount,
                  billStatus,
                  paymentMode,
                  dueDate,
                  invoiceStatus,
                  remarks,
                  // billStatus,
                } = user;
                acc.push([
                  key,
                  salesinvoiceNo,
                  createdAt,
                  partyName,
                  gstIn,
                  totalAmount,
                  taxAmount,
                  netTotalAmount,
                  billStatus,
                  paymentMode,
                  dueDate,
                  invoiceStatus,
                  remarks,
                  // billStatus,
                ]);

                return acc;
              }, [])
            : false;

          const usersList =
            !isEmpty(usersCsv) && usersCsv.length > 0 ? usersCsv : [];

          downloadFile({
            data: [...headerData, ...usersList].join("\n"),
            fileName: "SalesSummaryReport.csv",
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
          <title>Sales Summary Report | Mbook</title>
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
                Sales Summary Report
              </h1>
            </div>
          </div>
        </Col>
      </Row>
      <Row
        // className={
        //   salesSummaryRows.length == 0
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
            {/* <Col
              md={6}
              lg={6}
              sm={24}
              xs={24}
              className={media == "sm" || media == "xs" ? "mt-2 pr-3" : "pr-3"}
            >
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
                  value={billStatusList}
                  onChange={(newValue) => setBillStatusList(newValue)}
                  placeholder="Select Bill Status"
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
            </Col> */}
            <Col
              md={6}
              lg={6}
              sm={24}
              xs={24}
              className={media == "sm" || media == "xs" ? "mt-2 pr-3" : "pr-3"}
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
                  //     label: options.label,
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
              className={media == "sm" || media == "xs" ? "mt-2 pr-3" : "pr-5"}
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
                  //     label: options.label,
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
              className={
                media == "sm" || media == "xs" ? "mt-2 pr-3" : "pr-3 mt-6"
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
                        // setBillStatusList([]);
                        setInvoiceStatus([]);
                        setPaymentMode([]);
                        setTableLoading(true);
                        setTimeout(() => {
                          setTableLoading(false);
                        }, 2000);
                        setFilteredValues({
                          page: pageValue,
                          limit: 10,
                          organizationId: organizationId,
                        });
                        dispatch(loadSalesSummaryReport(stockGetPayload));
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
            windowDimensions.height > 700 &&
            windowDimensions.height < 830 &&
            salesSummaryDataTable.length > 0
              ? "mt-[1px] h-[80%] bg-[#ffffff] rounded-md"
              : windowDimensions.height > 830 &&
                windowDimensions.height < 1000 &&
                salesSummaryDataTable.length > 0
              ? "mt-[1px] h-[80%] bg-[#ffffff] rounded-md"
              : windowDimensions.height > 700 &&
                windowDimensions.height < 830 &&
                salesSummaryDataTable.length == 0
              ? "mt-[1px] h-[80%] bg-[#ffffff] rounded-md"
              : windowDimensions.height > 830 &&
                windowDimensions.height < 1000 &&
                salesSummaryDataTable.length == 0
              ? "mt-[1px] h-[80%] bg-[#ffffff] rounded-md"
              : windowDimensions.height >= 1000
              ? "mt-[1px] h-[80%] bg-[#ffffff] rounded-md"
              : "bg-[#ffffff] rounded-md"
          }
        >
          <Row className="flex flex-col">
            <Col md={24} lg={24} sm={24} xs={24} className="mt-5 mb-3 pb-5">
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
                      className="pr-1 sm:pr-3 ml-3 sm:ml-3 mt-3 lg:mt-0 md:mt-0 lg:ml-10 md:ml-10"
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
                      className="pr-3 sm:pr-3 ml-1 sm:ml-3"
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
                                  cursor: "pointer",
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
                className="custom-header-table"
                bordered
                columns={allColumns}
                dataSource={
                  salesSummaryRows &&
                  salesSummaryRows.length > 0 &&
                  !isEmpty(salesSummaryRows[0].partyName)
                    ? salesSummaryRows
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
                    ? salesSummaryRows.length
                    : sales_summary_report && sales_summary_report.pagination
                    ? sales_summary_report.pagination.totalItems
                    : "",
                  showTotal: (total, pageSize) => {
                    console.log(total, "total");
                    console.log(pageSize, "pageSize");
                    // const rowsPerPage =
                    //   sales_summary_report && sales_summary_report.limit;
                    // const currentPage =
                    //   sales_summary_report && sales_summary_report.page;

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
                          ? salesSummaryRows.length
                          : sales_summary_report &&
                            sales_summary_report.pagination
                          ? sales_summary_report.pagination.totalItems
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
                  x: salesSummaryDataTable.length > 0 ? 1125 : "100%",
                }}
              />
            </Col>
          </Row>
        </Col>
      </Row>
    </React.Fragment>
  );
};

SalesSummaryReport.propTypes = {
  location: PropTypes.any,
  itemId: PropTypes.any,
  organizationId: PropTypes.any,
  partyName: PropTypes.any,
  ledgerLoading: PropTypes.any,
};

export default SalesSummaryReport;
