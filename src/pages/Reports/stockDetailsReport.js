/* eslint eqeqeq: "off" */
import React, { useEffect, useState } from "react";
import MetaTags from "react-meta-tags";
import PropTypes from "prop-types";
import {
  Col,
  Row,
  Skeleton,
  // DatePicker,
  Table,
  Select,
  AutoComplete,
  Input,
  Spin,
  Typography,
  // Button,
} from "antd";
import "./index.css";
import { DownloadOutlined, CloseOutlined } from "@ant-design/icons";
import { BiCalendar } from "react-icons/bi";
import { useDispatch, useSelector } from "react-redux";
import moment from "moment";
import { isEmpty } from "lodash";
import useMedia from "use-media-antd-query";
import {
  loadStockReportList,
  // loadDashboardTransactions,
} from "../../store/reports/actions";
import DatePicker from "react-datepicker";
// import { loadVendor } from "../../store/vendor/actions";
import { loadItems } from "../../store/items/actions";
import api from "../../helpers";

const StockDetailsReport = (props) => {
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
  // const [vendorList, setVendorList] = useState([]);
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
    dispatch(loadStockReportList(stockGetPayload));
    dispatch(
      loadItems({
        organizationId: organizationId,
      })
    );
    // dispatch(
    //   loadVendor({
    //     organizationId: organizationId,
    //   })
    // );

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // reducer state
  const { stock_report_list = {} } = useSelector((state) => state.Reports);
  const { items_list = [] } = useSelector((state) => state.Items);
  // const { vendor_list = [] } = useSelector((state) => state.Vendor);

  // const vendorOptions =
  //   vendor_list && vendor_list.length > 0
  //     ? vendor_list.map((data) => {
  //         return { value: data._id, label: data.vendorName };
  //       })
  //     : [];
  const itemOptions =
    items_list && items_list.length > 0
      ? items_list.map((data) => {
          return { value: data._id, label: data.itemName };
        })
      : [];

  //header columns
  const HeaderData = [
    {
      key: "purchaseinvoiceDate",
      title: <p className="header-purchase-invoice font-semibold">Date</p>,
      dataIndex: "purchaseinvoiceDate",
      width: 120,
      // fixed: "left",
      sorter: (a, b) =>
        a.purchaseinvoiceDate.length - b.purchaseinvoiceDate.length,
    },
    {
      key: "itemName",
      title: <p className="header-purchase-invoice font-semibold">Item Name</p>,
      dataIndex: "itemName",
      width: 170,
    },
    {
      key: "noofStock",
      title: (
        <p className="header-purchase-invoice font-semibold">No of Stocks</p>
      ),
      dataIndex: "noofStock",
      width: 170,
    },
    {
      key: "purchasePrice",
      title: (
        <p className="header-purchase-invoice font-semibold">Purchase Price</p>
      ),
      dataIndex: "purchasePrice",
      width: 120,
    },
    {
      key: "sellingPrice",
      title: (
        <p className="header-purchase-invoice font-semibold">Selling Price</p>
      ),
      dataIndex: "sellingPrice",
      width: 120,
    },
    {
      key: "isProduct",
      title: <p className="header-purchase-invoice font-semibold">Product</p>,
      dataIndex: "isProduct",
      width: 120,
    },
    {
      key: "isService",
      title: <p className="header-purchase-invoice font-semibold">Service</p>,
      dataIndex: "isService",
      width: 120,
    },
  ];

  //filters
  const [pageValue, setPageValue] = useState("");
  const [filteredValues, setFilteredValues] = useState("");
  const applyFilters = () => {
    var fromDateFilter = fromDate ? moment(fromDate).format("YYYY-MM-DD") : "";
    var toDateFilter = toDate ? moment(toDate).format("YYYY-MM-DD") : "";

    var itemId = itemList && itemList.value ? itemList.value : "";
    // var vendorId =
    //   vendorList.length > 0
    //     ? vendorList.map((data) => data)
    //     : vendorList.length === 0
    //     ? ""
    //     : [];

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
    if (itemId) {
      searchValue.itemId = itemId;
    }
    // if (vendorId) {
    //   searchValue.vendorId = vendorId;
    // }

    const searchFilterValues = Object.keys(searchValue).forEach(
      (data) => !searchValue[data] && delete searchValue[data]
    );
    console.log(searchFilterValues, "searchFilterValues");
    setFilteredValues(searchValue);
    setTableLoading(true);
    dispatch(loadStockReportList(searchValue));
    setTimeout(() => {
      setTableLoading(false);
    }, 2000);
  };

  const [stockReportRows, setStockReportRows] = useState([
    {
      key: "",
      openingStock: "",
      noofStock: "",
      itemName: "",
      sellingPrice: "",
      isService: "",
      isProduct: "",
      barCodeNo: "",
      dateCreated: "",
      itemId: "",
      purchasePrice: "",
      purchaseinvoiceDate: "",
      purchaseinvoiceNo: "",
      serialId: "",
      serialDetails: "",
      batchDetails: "",
      serialStatus: "",
      status: "",
    },
  ]);

  const stockReportDataTable =
    !isEmpty(stock_report_list) && stock_report_list.data.length > 0
      ? stock_report_list.data.map((data, index) => {
          return {
            key: index + 1,
            openingStock: data.openingStock,
            noofStock: data.noofStock !== null ? data.noofStock : 0,
            itemName: data.itemName,
            sellingPrice: (
              <div className="flex font-label">
                <p
                  className="mr-1 text-[14px]"
                  style={{
                    fontFamily: "serif",
                  }}
                >
                  ₹{" "}
                </p>
                {data.salesPrice ? data.salesPrice : 0}
              </div>
            ),
            purchasePrice: (
              <div className="flex font-label">
                <p
                  className="mr-1 text-[14px]"
                  style={{
                    fontFamily: "serif",
                  }}
                >
                  ₹{" "}
                </p>
                {data.purchasePrice ? data.purchasePrice : 0}
              </div>
            ),
            isService: (
              <div
                className={
                  data.isService === true
                    ? "text-[#08a35ae0] font-semibold text-start"
                    : "text-[#bb1d0d] font-semibold text-start"
                }
              >
                {data.isService === true ? "YES" : "NO"}
              </div>
            ),
            isProduct: (
              <div
                className={
                  data.isProduct === true
                    ? "text-[#08a35ae0] font-semibold text-start"
                    : "text-[#bb1d0d] font-semibold text-start"
                }
              >
                {data.isProduct === true ? "YES" : "NO"}
              </div>
            ),
            barCodeNo: data.barCodeNo,
            dateCreated: data.createdAt,
            itemId: data._id,
            // purchasePrice: data.purchasePrice,
            purchaseinvoiceDate: data.createdAt
              ? moment(data.createdAt).format("DD-MM-YYYY")
              : "",
            purchaseinvoiceNo: data.purchaseinvoiceNo,
            serialId: data.serialId,
            serialDetails: data.serialDetails,
            batchDetails: data.batchDetails,
            serialStatus: data.serialStatus,
            status: data.status,
          };
        })
      : [];

  useEffect(() => {
    if (stockReportDataTable && stockReportDataTable.length > 0) {
      setStockReportRows(stockReportDataTable);
    } else {
      setStockReportRows([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stock_report_list]);

  //paginations
  const handlePagination = (page, pageSize) => {
    const filter = {
      page: page,
      limit: pageSize,
      organizationId: organizationId,
      itemId: filteredValues ? filteredValues.itemId : "",
      // vendorId: filteredValues ? filteredValues.vendorId : "",
      fromDate: filteredValues ? filteredValues.fromDate : "",
      toDate: filteredValues ? filteredValues.toDate : "",
    };

    const searchFilterValues = Object.keys(filter).forEach(
      (data) => !filter[data] && delete filter[data]
    );
    console.log(searchFilterValues, "searchFilterValues");
    setPageValue(page);
    dispatch(loadStockReportList(filter));
    setTableLoading(true);
    setTimeout(() => {
      setTableLoading(false);
    }, 2000);
  };

  //search , print and download
  const [search, setSearch] = useState("");

  const handleSearch = (event) => {
    // const filteredRows = stockReportDataTable
    //   .filter((row) =>
    //     row.itemName.toLowerCase().includes(event.target.value.toLowerCase())
    //   )
    //   .filter((item, index, self) => self.indexOf(item) === index); // Remove duplicates
    const filteredRows = stockReportDataTable.filter(
      (row) =>
        Object.values(row).some((data) =>
          String(data).toLowerCase().includes(event.target.value.toLowerCase())
        )
      // row.productName.toLowerCase().includes(event.target.value.toLowerCase())
    );
    setSearch(event.target.value);
    setStockReportRows(filteredRows);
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

    let searchValue = {};
    searchValue.organizationId = organizationId;

    api
      .post(`/org/getstockdetailreport`, searchValue)
      .then((response) => {
        const stockReportExcel =
          !isEmpty(response) && response.data.length > 0
            ? response.data.map((data, index) => {
                return {
                  key: index + 1,
                  openingStock: data.openingStock,
                  noofStock: data.noofStock,
                  itemName: data.itemName,
                  sellingPrice: data.salesPrice,
                  isService: data.isService === true ? "YES" : "NO",
                  isProduct: data.isProduct === true ? "YES" : "NO",
                  barCodeNo: data.barCodeNo,
                  dateCreated: data.createdAt,
                  itemId: data._id,
                  purchasePrice: data.purchasePrice,
                  purchaseinvoiceDate: data.createdAt
                    ? moment(data.createdAt).format("DD-MM-YYYY")
                    : "",
                  purchaseinvoiceNo: data.purchaseinvoiceNo,
                  serialId: data.serialId,
                  serialDetails: data.serialDetails,
                  batchDetails: data.batchDetails,
                  serialStatus: data.serialStatus,
                  status: data.status,
                };
              })
            : [];
        setTimeout(() => {
          let headerData = [
            "S.No, Date,Item Name,No of Stocks,Purchase Price, Selling Price, Product, Service",
          ];

          let usersCsv = !isEmpty(stockReportExcel)
            ? stockReportExcel.reduce((acc, user) => {
                const {
                  key,
                  purchaseinvoiceDate,
                  itemName,
                  noofStock,
                  purchasePrice,
                  sellingPrice,
                  isProduct,
                  isService,
                } = user;
                acc.push([
                  key,
                  purchaseinvoiceDate,
                  itemName,
                  noofStock,
                  purchasePrice,
                  sellingPrice,
                  isProduct,
                  isService,
                ]);

                return acc;
              }, [])
            : false;

          const usersList =
            !isEmpty(usersCsv) && usersCsv.length > 0 ? usersCsv : [];

          downloadFile({
            data: [...headerData, ...usersList].join("\n"),
            fileName: "StockDetailsReport.csv",
            fileType: "text/csv",
          });
          setDownloadLoading(false);
        }, 2500);
        return response.data;
      })
      .catch((error) => Promise.reject(error));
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
          <title>Stock Details Report | Mbook</title>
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
                Stock Details Report
              </h1>
            </div>
          </div>
        </Col>
      </Row>
      <Row
        // className={
        //   stockReportRows.length == 0
        //     ? "add-sales-summary-reports-extra-large-device-without-data"
        //     : windowDimensions.height >= 500 && windowDimensions.height < 600
        //     ? "stock-details-report-small-device"
        //     : windowDimensions.height >= 600 && windowDimensions.height < 700
        //     ? "stock-details-report-small-device"
        //     : windowDimensions.height >= 700 && windowDimensions.height < 800
        //     ? "stock-details-report-medium-device"
        //     : windowDimensions.height >= 800 && windowDimensions.height <= 900
        //     ? "stock-details-report-large-device"
        //     : windowDimensions.height > 900 && windowDimensions.height <= 1000
        //     ? "stock-details-report-extra-large-device"
        //     : windowDimensions.height > 1000 && windowDimensions.height < 1200
        //     ? "stock-details-report-infinite-extra-large-device"
        //     : windowDimensions.height > 1200
        //     ? "stock-details-report-infinite-extra-extra-large-device"
        //     : "stock-details-report-medium-device"
        // }
        className="w-[100%]"
      >
        <Col
          span={24}
          className={
            windowDimensions.height >= 500 && windowDimensions.height <= 700
              ? "mt-2 pr-4 pl-4 pt-3 pb-2 h-[35%] mb-4 bg-[#ffffff] rounded-md"
              : windowDimensions.height >= 700 && windowDimensions.height < 1000
              ? "mt-2 pr-4 pl-4 pt-3 pb-2 h-[21%] mb-4 bg-[#ffffff] rounded-md"
              : "mt-2 pr-4 pl-4 pt-3 pb-2 h-[15%] mb-4 bg-[#ffffff] rounded-md"
          }
        >
          <Row className="pr-2 pl-2 pt-3 pb-2 rounded-md">
            <Col md={6} lg={6} sm={24} xs={24} className="pr-3">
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
                    marginTop: media == "sm" || media == "xs" ? "6px" : "",
                  }}
                ></Skeleton.Input>
              ) : (
                <Select
                  allowClear
                  value={itemList}
                  // onChange={(newValue, options) =>
                  //   setItemList({ value: newValue, label:options && options.label })
                  // }
                  onChange={(newValue, option) => {
                    if (!newValue) {
                      setItemList(undefined);
                    } else {
                      setItemList({
                        label: option?.label,
                        value: newValue,
                      });
                    }
                  }}
                  placeholder="Select Item"
                  // mode="multiple"
                  options={itemOptions}
                  // maxTagTextLength={11}
                  // maxTagCount={"responsive"}
                  className={
                    media == "sm"
                      ? "w-[366px] h-[40px] mt-2"
                      : media == "xs"
                      ? "w-[230px] h-[40px] mt-2"
                      : "w-[100%] h-[40px]"
                  }
                  rootClassName="purchase-label"
                />
              )}
            </Col>
            {/* <Col md={6} lg={6} sm={24} xs={24} className="pr-3">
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
                    marginTop: media == "sm" || media == "xs" ? "6px" : "",
                  }}
                ></Skeleton.Input>
              ) : (
                <Select
                  value={vendorList}
                  onChange={(newValue) => setVendorList(newValue)}
                  placeholder="Select Vendor"
                  mode="multiple"
                  maxTagTextLength={11}
                  maxTagCount={"responsive"}
                  options={vendorOptions}
                  className={
                    // vendorList.length >= 2
                    //   ? "w-[100%] h-[100%]"
                    //   :
                    media == "sm"
                      ? "w-[366px] h-[40px] mt-2"
                      : media == "xs"
                      ? "w-[230px] h-[40px] mt-2"
                      : "w-[100%] h-[40px]"
                  }
                  rootClassName="purchase-label"
                />
              )}
            </Col> */}
            <Col
              md={6}
              lg={6}
              sm={24}
              xs={24}
              className={
                media === "lg" ||
                media === "xl" ||
                media === "xxl" ||
                media === "md"
                  ? "pr-3"
                  : "pr-3"
              }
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
                media === "lg" ||
                media === "xl" ||
                media === "xxl" ||
                media === "md"
                  ? "pr-3"
                  : "pr-3"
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
                  popperClassName={"z-10 ml-3"}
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
                        // setVendorList([]);
                        dispatch(loadStockReportList(stockGetPayload));
                        setTableLoading(true);
                        setFilteredValues({
                          page: pageValue ? pageValue : 1,
                          limit: 10,
                          organizationId: organizationId,
                        });
                        setTimeout(() => {
                          setTableLoading(false);
                        }, 2000);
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
              : windowDimensions.height >= 700 && windowDimensions.height < 900
              ? "bg-[#ffffff] rounded-md h-[90vh]"
              : windowDimensions.height >= 900 && windowDimensions.height < 1000
              ? "bg-[#ffffff] rounded-md h-[75vh]"
              : windowDimensions.height >= 1000 &&
                windowDimensions.height < 1200
              ? "bg-[#ffffff] rounded-md h-[70vh]"
              : "bg-[#ffffff] rounded-md h-[65vh]"
          }
        >
          <Row className="flex flex-col">
            <Col md={24} lg={24} sm={24} xs={24} className="mt-4 mb-3 pb-5">
              <Row className="flex justify-between">
                <Col
                  md={10}
                  lg={10}
                  sm={24}
                  xs={24}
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
                          placeholder="Search Item"
                          style={{
                            fontFamily: "Poppins",
                            // minHeight: "35px",
                            // border: "1px solid lightgray",
                            fontSize: "11px",
                          }}
                          className="rounded-sm"
                          // bordered={false}
                          name="search"
                          value={search}
                          onChange={(e) => handleSearch(e)}
                        />
                      </AutoComplete>
                    </div>
                  )}
                </Col>
                <Col md={14} lg={14} sm={24} xs={24} className="pr-1">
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
                            height: "35px",
                            marginLeft:
                              media == "sm" || media == "xs" ? "6px" : "",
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
                                ? "cursor-pointer flex justify-center border pt-[5px] pb-[5px] ml-4 mr-4 rounded-sm border-1"
                                : // ? "cursor-pointer border pt-[5px] pb-[5px] ml-3 mr-2 rounded-sm border-1"
                                  "cursor-pointer flex justify-center border pt-[5px] pb-[5px] rounded-sm border-1"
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
                              <p className="flex">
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
                  ? "pt-6 pl-4 purchase-invoice-orders"
                  : "pr-1 pl-4 purchase-invoice-orders"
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
                  stockReportRows &&
                  stockReportRows.length > 0 &&
                  !isEmpty(stockReportRows[0].itemId)
                    ? stockReportRows
                    : []
                }
                rowClassName={"table-row-label p-0"}
                expandable={{
                  // expandedRowRender: expandedRowRender,
                  defaultExpandAllRows: false,
                  // expandIconColumnIndex: 5,
                }}
                pagination={{
                  defaultPageSize: 10,
                  showSizeChanger: true,
                  onShowSizeChange: (e) => console.log(e, "page limit"),
                  pageSizeOptions: ["5", "10", "20", "30"],
                  onChange: (page, pageSize) =>
                    handlePagination(page, pageSize),
                  // page
                  total: !isEmpty(search)
                    ? stockReportRows.length
                    : stock_report_list && stock_report_list.pagination
                    ? stock_report_list.pagination.totalItems
                    : "",
                  showTotal: (total, pageSize) => {
                    console.log(total, "total");
                    console.log(pageSize, "pageSize");
                    // const rowsPerPage =
                    //   quotation_estimation_report && quotation_estimation_report.limit;
                    // const currentPage =
                    //   quotation_estimation_report && quotation_estimation_report.page;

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
                          ? stockReportRows.length
                          : stock_report_list && stock_report_list.pagination
                          ? stock_report_list.pagination.totalItems
                          : total}
                      </p>
                    );
                  },
                }}
                sortDirections={"ascend"}
                loading={tableLoading ? true : false}
                showSorterTooltip={"sorter-icon"}
                scroll={{ y: "100%", x: 825 }}
              />
            </Col>
          </Row>
        </Col>
      </Row>
    </React.Fragment>
  );
};

StockDetailsReport.propTypes = {
  location: PropTypes.any,
  itemId: PropTypes.any,
  organizationId: PropTypes.any,
  partyName: PropTypes.any,
  ledgerLoading: PropTypes.any,
};

export default StockDetailsReport;
