/* eslint eqeqeq: "off" */
import React, { useEffect, useState, useRef } from "react";
import MetaTags from "react-meta-tags";
import {
  AutoComplete,
  Button,
  Col,
  Divider,
  Input,
  Row,
  Select,
  Modal,
  Table,
  Tooltip,
  // Image,
  Typography,
  Switch,
  Skeleton,
  Badge,
  DatePicker,
  Popover,
  Dropdown,
  // Skeleton,
} from "antd";

import {
  SettingOutlined,
  SearchOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
  // EditOutlined,
  MenuOutlined,
  EyeFilled,
  FileTextOutlined,
  DownOutlined,
} from "@ant-design/icons";
import "./index.css";
import { items } from "./data";
// import { TableData } from "./data";
import { Prompt, useHistory } from "react-router";
import { Link } from "react-router-dom";
import { isEmpty } from "lodash";
import useBeforeUnload from "../../components/Prompting";
import { useDispatch, useSelector } from "react-redux";
import { loadPurchaseOrders } from "../../store/purchase-orders/actions";
import { BiCalendar } from "react-icons/bi";
import moment from "moment";
import { toast, ToastContainer } from "react-toastify";
import useMedia from "use-media-antd-query";
import { FaRegEdit } from "react-icons/fa";
import api from "../../helpers";
import { loadPrefixSettingsList } from "../../store/expenses/actions";
import PlayButton from "../../assets/images/play-button.png";

const PurchaseOrders = () => {
  const dispatch = useDispatch();
  const history = useHistory();
  //state initial
  const [loading, setLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  // const [selectDays, setSelectDays] = useState([]);
  const [search, setSearch] = useState("");
  const [showOrders, setShowOrders] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [fromDate, setFromDate] = useState(false);
  const [toDate, setToDate] = useState(false);
  const [selectedOption, setSelectedOption] = useState("Select Options");

  //organisation id from login response

  const userName = localStorage.getItem("authData");

  const userNameDetails = JSON.parse(userName);

  const organizationId = !isEmpty(userNameDetails)
    ? userNameDetails.user.organizations[0].organizationId
    : "";
  const userId = !isEmpty(userNameDetails) ? userNameDetails.user._id : "";

  const purchaseList = { organizationId: organizationId, status: 1 };
  const purchasePrefixList = {
    organizationId: organizationId,
    isType: "isPurchaseOrders",
  };
  //api loader
  useEffect(() => {
    setLoading(true);
    setTableLoading(true);
    setTimeout(() => {
      setLoading(false);
      setTableLoading(false);
    }, 2000);
    dispatch(loadPurchaseOrders(purchaseList));
    dispatch(loadPrefixSettingsList(purchasePrefixList));
    setShowOrders({ label: "Show Open Orders", value: "Show Open Orders" });
  }, []);

  //Reducer state
  const { purchase_order_list = [] } = useSelector(
    (state) => state.PurchaseOrders
  );
  const { prefix_settings_list = [] } = useSelector((state) => state.Expenses);

  //States data
  const [invoiceShow, setInvoiceShow] = useState(false);
  const [prefixValidations, setPrefixValidations] = useState(false);
  const [purchaseData, setPurchaseData] = useState({
    prefix: "",
    seqNo: "",
    purchaseInvoiceNo: "",
    purchaseInvoiceDate: "",
  });

  const handleChange = (e) => {
    setPurchaseData({
      ...purchaseData,
      [e.target.name]: e.target.value,
    });
  };

  const media = useMedia();
  const [searchOpen, setSearchOpen] = useState(false);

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

  //Custom Fields State values
  const [settingsFieldModal, setSettingsFieldModal] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);

  const handleCancel = () => {
    setSettingsFieldModal(false);
  };

  //header columns
  const HeaderData = [
    {
      key: "poDate",
      title: <p className="header-purchase-invoice font-semibold">Date</p>,
      dataIndex: "poDate",
      sortDirections: ["ascend"],
      sorter: (a, b) => a.date.length - b.date.length,
    },
    {
      key: "poNo",
      title: <p className="header-purchase-invoice font-semibold">PO No</p>,
      // title: "Purchase Order Number",
      dataIndex: "poNo",
    },
    {
      key: "vendorName",
      title: (
        <p className="header-purchase-invoice font-semibold">Party Name</p>
      ),
      dataIndex: "vendorName",
    },
    {
      key: "povalidDate",
      title: (
        <p className="header-purchase-invoice font-semibold">Valid Till</p>
      ),
      dataIndex: "povalidDate",
    },
    {
      key: "NetAmount",
      title: <p className="header-purchase-invoice font-semibold">Amount</p>,
      dataIndex: "NetAmount",
    },
    {
      key: "status",
      title: <p className="header-purchase-invoice font-semibold">Status</p>,
      dataIndex: "status",
    },
    {
      key: "action",
      title: <p className="header-purchase-invoice font-semibold">Action</p>,
      dataIndex: "action",
    },
  ];

  const purchaseRoutes = (data) => {
    history.push({
      pathname: "/purchase-orders/data",
      state: data,
    });
  };

  //purchase rows
  const [purchaseRemoveId, setPurchaseRemoveId] = useState("");
  const [purchaseRows, setPurchaseRows] = useState([
    {
      _id: "",
      key: "",
      NetAmount: "",
      authorizedsignatur: "",
      autoamountroundoff: "",
      beforeautoroundoffamount: "",
      charge: "",
      createdAt: "",
      createdBy: "",
      financialyearId: "",
      isHistory: "",
      items: [],
      notes: "",
      organizationId: "",
      poDate: "",
      poNo: "",
      povalidDate: "",
      status: "",
      subtotalamount: "",
      taxableAmonut: "",
      termsandconditions: "",
      totaltax: "",
      totaltaxableValue: "",
      transActionType: "",
      type: "",
      updatedAt: "",
      vendorAddress: "",
      vendorCity: "",
      action: "",
      vendorId: "",
      vendorName: "",
      vendorNameValue: "",
    },
  ]);

  //data table
  const purchaseDataTable =
    purchase_order_list && purchase_order_list.length > 0
      ? purchase_order_list.map((data, index) => {
          const poDateValue = data.poDate ? moment() : 0;
          const poValidTill = data.povalidDate ? moment(data.povalidDate) : 0;

          const validTill = poValidTill.diff(poDateValue, "days");
          const purchaseOrderStatus =
            data && data.status && data.status.length > 0
              ? data.status[0].statusCode
              : "";
          const actionList = (
            <div className="w-[50px]">
              <Tooltip
                placement="topRight"
                title={
                  purchaseOrderStatus !== undefined && purchaseOrderStatus === 2
                    ? "View Purchase Order"
                    : "Edit Purchase Order"
                }
                onClick={() => {
                  // purchaseRoutes(data);
                  history.push({
                    pathname: "/create-purchase-orders",
                    state: {
                      purchaseData: data ? data : "",
                      organizationId: organizationId,
                      userId: userId,
                      mode: "update",
                      // itemList: itemList,
                    },
                  });
                }}
                className="w-[100%] font-label text-[12px] flex justify-center"
              >
                {purchaseOrderStatus !== undefined &&
                purchaseOrderStatus === 2 ? (
                  <EyeFilled className="cursor-pointer text-[#3498db] text-[18px] pr-1" />
                ) : (
                  <FaRegEdit className="mb-[-8px] cursor-pointer mr-2 text-[18px] font-semibold text-[#49a563]" />
                )}
              </Tooltip>
              <Divider />
              <Tooltip
                placement="topRight"
                title="Delete purchase order"
                onClick={() => {
                  setDeletePurchaseModal(true);
                  setPurchaseRemoveId(data._id);
                }}
                className={
                  purchaseOrderStatus !== undefined && purchaseOrderStatus === 2
                    ? "w-[100%] font-label text-[12px] flex justify-center pointer-events-none opacity-1"
                    : "w-[100%] font-label text-[12px] flex justify-center"
                }
              >
                <DeleteOutlined className="mt-[-8px] cursor-pointer mr-2 text-[18px] font-semibold text-[#b31707]" />
              </Tooltip>
            </div>
          );
          return {
            _id: data._id,
            key: index + 1,
            NetAmount: (
              <h1
                className="cursor-pointer"
                onClick={() => purchaseRoutes(data)}
              >
                {data.totalAmount && data.autoroundoff == true
                  ? "₹ " + Math.round(data.totalAmount)
                  : "₹ " + parseFloat(data.totalAmount).toFixed(2)}
              </h1>
            ),
            authorizedsignatur: data.authorizedsignatur,
            autoamountroundoff: data.autoamountroundoff,
            autoroundoff: data.autoroundoff,
            autoroundoffamount: data.autoroundoffamount,
            beforeautoroundoffamount: data.beforeautoroundoffamount,
            charge: data.charge,
            createdAt: data.createdAt
              ? moment(data.createdAt).format("DD-MM-YYYY")
              : "",
            createdBy: data.createdBy,
            financialyearId: data.financialyearId,
            isHistory: data.isHistory,
            items: data.items,
            notes: data.notes,
            organizationId: data.organizationId,
            poDate: (
              <h1
                className="cursor-pointer header-sales-invoice"
                onClick={() => purchaseRoutes(data)}
              >
                {data.poDate ? moment(data.poDate).format("DD-MM-YYYY") : ""}
              </h1>
            ),
            poNo: (
              <h1
                className="cursor-pointer header-sales-invoice"
                onClick={() => purchaseRoutes(data)}
              >
                {data.prefixName !== undefined
                  ? data.prefixName + "" + data.poNo
                  : data.poNo}
              </h1>
            ),
            fullyPaid: (
              <Badge
                className={
                  data.markasfullypaid === true
                    ? "bg-[green] font-semibold header-sales-invoice rounded-md text-[white] text-[11px] pt-1 pb-1 pr-3 pl-3"
                    : "bg-[#eb7367] font-semibold header-sales-invoice rounded-md text-[white] text-[11px] pt-1 pb-1 pr-3 pl-3"
                }
                onClick={() => purchaseRoutes(data)}
              >
                {data.markasfullypaid === true ? "YES" : "NO"}
              </Badge>
            ),
            povalidDate: (
              <h1
                className="cursor-pointer header-sales-invoice"
                onClick={() => purchaseRoutes(data)}
              >
                <Badge
                  className={
                    data.povalidDate && validTill > 10
                      ? "bg-[#edf6ef] text-[12px] font-label font-semibold rounded-md text-[#49a563] p-2"
                      : "bg-[#f1e7e9] text-[12px] font-label font-semibold rounded-md text-[#d01717] p-2"
                  }
                >
                  {data.povalidDate && validTill > 1
                    ? "Due In " + validTill + " Days"
                    : validTill == 1
                    ? "Due In " + validTill + " Day"
                    : validTill <= 0
                    ? "Expired"
                    : ""}
                </Badge>
              </h1>
            ),
            subtotalamount: data.subtotalamount,
            taxableAmonut: data.taxableAmonut,
            termsandconditions: data.termsandconditions,
            totaltax: data.totaltax,
            totaltaxableValue: data.totaltaxableValue,
            transActionType: data.transActionType,
            type: data.type,
            updatedAt: data.updatedAt,
            vendorAddress: data.vendorAddress,
            vendorCity: data.vendorCity,
            vendorId: data.vendorId,
            vendorName: (
              <h1
                className="cursor-pointer header-sales-invoice"
                onClick={() => purchaseRoutes(data)}
              >
                {data.vendorName}
              </h1>
            ),
            vendorNameValue: data.vendorName,
            action: (
              <Popover
                placement="bottom"
                trigger={"hover"}
                content={actionList}
                overlayClassName="ml-[-20px]"
              >
                <div className="cursor-pointer pr-1 pt-1">
                  <MenuOutlined />
                </div>
              </Popover>
            ),
            status: (
              <Badge
                className={
                  (data.status &&
                    data.status.length > 0 &&
                    data.status[0].statusName === "Active") ||
                  data.status[0].statusName === "Open"
                    ? "bg-[#edf6ef] header-sales-invoice font-semibold rounded-md text-[#49a563] p-2"
                    : "bg-[#f1e7e9] header-sales-invoice font-semibold rounded-md text-[#d01717] p-2"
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
    if (purchaseDataTable && purchaseDataTable.length > 0) {
      setPurchaseRows(purchaseDataTable);
    } else {
      setPurchaseRows([
        {
          _id: "",
          key: "",
          NetAmount: "",
          authorizedsignatur: "",
          autoamountroundoff: "",
          beforeautoroundoffamount: "",
          charge: "",
          createdAt: "",
          createdBy: "",
          financialyearId: "",
          isHistory: "",
          items: [],
          notes: "",
          organizationId: "",
          poDate: "",
          poNo: "",
          povalidDate: "",
          status: "",
          subtotalamount: "",
          taxableAmonut: "",
          termsandconditions: "",
          totaltax: "",
          totaltaxableValue: "",
          transActionType: "",
          type: "",
          updatedAt: "",
          vendorAddress: "",
          vendorCity: "",
          vendorId: "",
          vendorName: "",
          vendorNameValue: "",
        },
      ]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [purchase_order_list]);

  //data table
  const hasSelected = selectedRowKeys.length > 0;
  const [expandedRowKeys, setExpandedRowKeys] = useState([]);
  const onTableRowExpand = (expanded, record) => {
    const keys = [];
    if (expanded) {
      keys.push(record._id); // I have set my record.id as row key. Check the documentation for more details.
    }

    setExpandedRowKeys(keys);
  };

  console.log(selectedRowKeys, "selectedRowKeys");

  //expand row

  const expandColumns = [
    {
      title: <p className="header-expand-purchase-invoice">Model</p>,
      dataIndex: "itemName",
      key: "itemName",
    },
    {
      title: <p className="header-expand-purchase-invoice">Quantity</p>,
      // title: <p className="header-expand-purchase-invoice">Quantity / IMEI</p>,
      key: "qty",
      dataIndex: "qty",
    },
    {
      title: <p className="header-expand-purchase-invoice">Purchase Price</p>,
      dataIndex: "priceofitem",
      key: "priceofitem",
    },
    {
      title: <p className="header-expand-purchase-invoice">Discount</p>,
      dataIndex: "discount",
      key: "discount",
    },
    {
      title: <p className="header-expand-purchase-invoice">Tax Value</p>,
      dataIndex: "taxValue",
      key: "taxValue",
    },
    {
      title: <p className="header-expand-purchase-invoice">Total</p>,
      dataIndex: "totalAmount",
      key: "totalAmount",
    },
  ];
  const expandedRowRender = (row) => {
    const expandRowData =
      row && row.items.length > 0
        ? row.items.map((data) => {
            return {
              discount: data.discount,
              discountpercentage: data.discountpercentage,
              itemId: data.itemId,
              itemName: data.itemName,
              priceofitem: data.priceofitem
                ? parseFloat(data.priceofitem).toFixed(2)
                : 0,
              qty: data.qty,
              subtotal: data.subtotal
                ? parseFloat(data.subtotal).toFixed(2)
                : 0,
              taxValue: data.tax ? parseFloat(data.tax).toFixed(2) : 0,
              taxpercentageId: data.taxpercentageId,
              totalAmount: data.amount ? parseFloat(data.amount).toFixed(2) : 0,
              _id: data._id,
            };
          })
        : [];
    return (
      <Table
        columns={expandColumns}
        dataSource={expandRowData}
        pagination={false}
        rowClassName={"header-expand-purchase-invoice-column"}
      />
    );
  };
  const handleSearch = (event) => {
    const filteredRows = purchaseDataTable
      .filter((row) =>
        row.vendorNameValue
          .toLowerCase()
          .includes(event.target.value.toLowerCase())
      )
      .filter((item, index, self) => self.indexOf(item) === index); // Remove duplicates
    setSearch(event.target.value);
    setPurchaseRows(filteredRows);
    setTableLoading(true);
    setTimeout(() => {
      setTableLoading(false);
    }, 2000);
  };

  const [deletePurchaseModal, setDeletePurchaseModal] = useState(false);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);

  const ordersObj =
    showOrders && showOrders.value === "Show All Orders"
      ? {
          organizationId: organizationId,
        }
      : {
          organizationId: organizationId,
          status:
            showOrders && showOrders.value === "Show Closed Orders" ? 2 : 1,
        };

  //deletPurchase api integrations
  const deletePurchaseOrders = () => {
    setIsButtonDisabled(true);
    setTimeout(() => {
      setIsButtonDisabled(false);
    }, 6000);
    const itemListData = {
      organizationId: organizationId,
      poId: purchaseRemoveId,
      // poId: selectedRowKeys.length > 0 ? selectedRowKeys[0] : "",
      deletedBy: !isEmpty(userNameDetails) ? userNameDetails.user._id : "",
    };
    api
      .post("/org/deletepurchaseorder", itemListData)
      .then((res) => {
        setTimeout(() => {
          dispatch(loadPurchaseOrders(ordersObj));
          setDeletePurchaseModal(false);
          setSelectedRowKeys([]);
          toast.error("Purchase orders deleted successfully");
        }, 1000);
        return res.data;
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
        toast.error(errorMsg || "there is an issue while adding prefix");
        return Promise.reject(error);
      });
  };

  const [isPrefixButtonDisabled, setIsPrefixButtonDisabled] = useState(false);

  //Prefix settings list
  const createPrefixSettings = () => {
    if (purchaseData.prefix && purchaseData.seqNo) {
      setIsPrefixButtonDisabled(true);
      setTimeout(() => {
        setIsPrefixButtonDisabled(false);
      }, 6000);
      const prefixList = {
        organizationId: organizationId,
        prefix: purchaseData.prefix,
        sequenceNo: purchaseData.seqNo,
        isEnable: invoiceShow === true ? true : false,
        isType: "isPurchase",
        createdBy: userId,
      };
      api
        .post("/org/addnewsequenceno", prefixList)
        .then((res) => {
          dispatch(loadPrefixSettingsList(purchasePrefixList));
          toast.success("Prefix updated successfully");
          setSettingsFieldModal(false);
          setPrefixValidations(false);
          return res.data;
        })
        .catch((error) => {
          const errorMsg =
            error &&
            error.response &&
            error.response.data &&
            error.response.data.message;
          toast.error(errorMsg || "there is an issue while adding prefix");
          return Promise.reject(error);
        });
    } else {
      setSettingsFieldModal(true);
      setPrefixValidations(true);
    }
  };

  //prefix setting value listed

  useEffect(() => {
    if (prefix_settings_list && prefix_settings_list.isEnable === true) {
      setPurchaseData({
        ...purchaseData,
        prefix: prefix_settings_list.lastprefixName,
        seqNo: prefix_settings_list.lastsequenceNo,
      });
      setInvoiceShow(true);
    } else {
      setPurchaseData({
        ...purchaseData,
        prefix: "",
        seqNo: "",
      });
      setInvoiceShow(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefix_settings_list]);

  //select days options start
  const options = [
    "Lifetime",
    "Today",
    "Yesterday",
    "This Week",
    "Last 7 days",
    "Last Week",
    "This Month",
    "Last 30 days",
    "Last Month",
    "Custom Range",
  ];
  const filterDataByDate = (filter) => {
    const purchaseInvoiceArray =
      purchase_order_list && purchase_order_list.length > 0
        ? purchase_order_list
        : [];
    const currentDate = new Date();

    let filteredData = purchaseInvoiceArray;

    if (filter === "Today") {
      filteredData = purchaseInvoiceArray.filter((item) => {
        const itemDate = new Date(item.createdAt);
        return itemDate.toDateString() === currentDate.toDateString();
      });
    } else if (filter === "Yesterday") {
      filteredData = purchaseInvoiceArray.filter((item) => {
        const itemDate = new Date(item.createdAt);
        const yesterday = new Date(currentDate);
        yesterday.setDate(currentDate.getDate() - 1);
        return itemDate.toDateString() === yesterday.toDateString();
      });
    } else if (filter === "This Week") {
      const startOfWeek = new Date(currentDate);
      startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
      filteredData = purchaseInvoiceArray.filter((item) => {
        const itemDate = new Date(item.createdAt);
        return itemDate >= startOfWeek && itemDate <= currentDate;
      });
    } else if (filter === "Last 7 days") {
      const last7Days = new Date(currentDate);
      last7Days.setDate(currentDate.getDate() - 7);
      filteredData = purchaseInvoiceArray.filter((item) => {
        const itemDate = new Date(item.createdAt);
        return itemDate >= last7Days && itemDate <= currentDate;
      });
    } else if (filter === "Last Week") {
      const startOfThisWeek = new Date(currentDate);
      startOfThisWeek.setDate(currentDate.getDate() - currentDate.getDay());
      const startOfLastWeek = new Date(startOfThisWeek);
      startOfLastWeek.setDate(startOfThisWeek.getDate() - 7);

      const endOfLastWeek = new Date(startOfThisWeek);
      endOfLastWeek.setDate(startOfThisWeek.getDate() - 1);

      filteredData = purchaseInvoiceArray.filter((item) => {
        const itemDate = new Date(item.createdAt);
        return itemDate >= startOfLastWeek && itemDate <= endOfLastWeek;
      });
    } else if (filter === "This Month") {
      const startOfMonth = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        1
      );
      filteredData = purchaseInvoiceArray.filter((item) => {
        const itemDate = new Date(item.createdAt);
        return itemDate >= startOfMonth && itemDate <= currentDate;
      });
    } else if (filter === "Last Month") {
      const startOfLastMonth = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() - 1,
        1
      );
      const endOfLastMonth = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        0
      );
      filteredData = purchaseInvoiceArray.filter((item) => {
        const itemDate = new Date(item.createdAt);
        return itemDate >= startOfLastMonth && itemDate <= endOfLastMonth;
      });
    } else if (filter === "Last 30 days") {
      const last30Days = new Date(currentDate);
      last30Days.setDate(currentDate.getDate() - 30);
      filteredData = purchaseInvoiceArray.filter((item) => {
        const itemDate = new Date(item.createdAt);
        return itemDate >= last30Days && itemDate <= currentDate;
      });
    } else if (filter === "Custom Range") {
      if (!fromDate || !toDate) {
        console.error(
          "Custom Range requires both fromDate and toDate to be set"
        );
        return;
      }

      const from = new Date(fromDate);
      const to = new Date(toDate);

      if (isNaN(from.getTime()) || isNaN(to.getTime())) {
        console.error("Invalid date format for Custom Range");
        return;
      }

      filteredData = purchaseInvoiceArray.filter((item) => {
        const itemDate = new Date(item.createdAt);
        return itemDate >= from && itemDate <= to;
      });
    }

    setPurchaseRows(
      filteredData.map((data, index) => {
        const poDateValue = data.poDate ? moment() : 0;
        const poValidTill = data.povalidDate ? moment(data.povalidDate) : 0;

        const validTill = poValidTill.diff(poDateValue, "days");
        const purchaseOrderStatus =
          data && data.status && data.status.length > 0
            ? data.status[0].statusCode
            : "";
        const actionList = (
          <div className="w-[50px]">
            <Tooltip
              placement="topRight"
              title={
                purchaseOrderStatus !== undefined && purchaseOrderStatus === 2
                  ? "View Purchase Order"
                  : "Edit Purchase Order"
              }
              onClick={() => {
                // purchaseRoutes(data);
                history.push({
                  pathname: "/create-purchase-orders",
                  state: {
                    purchaseData: data ? data : "",
                    organizationId: organizationId,
                    userId: userId,
                    mode: "update",
                    // itemList: itemList,
                  },
                });
              }}
              className="w-[100%] font-label text-[12px] flex justify-center"
            >
              {purchaseOrderStatus !== undefined &&
              purchaseOrderStatus === 2 ? (
                <EyeFilled className="cursor-pointer text-[16px] pr-3" />
              ) : (
                <FaRegEdit className="mb-[-8px] cursor-pointer mr-2 text-[18px] font-semibold text-[#49a563]" />
              )}
            </Tooltip>
            <Divider />
            <Tooltip
              placement="topRight"
              title="Delete purchase order"
              onClick={() => {
                setDeletePurchaseModal(true);
                setPurchaseRemoveId(data._id);
              }}
              className={
                purchaseOrderStatus !== undefined && purchaseOrderStatus === 2
                  ? "w-[100%] font-label text-[12px] flex justify-center pointer-events-none opacity-1"
                  : "w-[100%] font-label text-[12px] flex justify-center"
              }
            >
              <DeleteOutlined className="mt-[-8px] cursor-pointer mr-2 text-[18px] font-semibold text-[#b31707]" />
            </Tooltip>
          </div>
        );
        return {
          _id: data._id,
          key: index + 1,
          NetAmount: (
            <h1 className="cursor-pointer" onClick={() => purchaseRoutes(data)}>
              {data.totalAmount && data.autoroundoff == true
                ? "₹ " + Math.round(data.totalAmount)
                : "₹ " + parseFloat(data.totalAmount).toFixed(2)}
            </h1>
          ),
          authorizedsignatur: data.authorizedsignatur,
          autoamountroundoff: data.autoamountroundoff,
          autoroundoff: data.autoroundoff,
          autoroundoffamount: data.autoroundoffamount,
          beforeautoroundoffamount: data.beforeautoroundoffamount,
          charge: data.charge,
          createdAt: data.createdAt
            ? moment(data.createdAt).format("DD-MM-YYYY")
            : "",
          createdBy: data.createdBy,
          financialyearId: data.financialyearId,
          isHistory: data.isHistory,
          items: data.items,
          notes: data.notes,
          organizationId: data.organizationId,
          poDate: (
            <h1
              className="cursor-pointer header-sales-invoice"
              onClick={() => purchaseRoutes(data)}
            >
              {data.poDate ? moment(data.poDate).format("DD-MM-YYYY") : ""}
            </h1>
          ),
          poNo: (
            <h1
              className="cursor-pointer header-sales-invoice"
              onClick={() => purchaseRoutes(data)}
            >
              {data.prefixName !== undefined
                ? data.prefixName + "" + data.poNo
                : data.poNo}
            </h1>
          ),
          fullyPaid: (
            <Badge
              className={
                data.markasfullypaid === true
                  ? "bg-[green] font-semibold header-sales-invoice rounded-md text-[white] text-[11px] pt-1 pb-1 pr-3 pl-3"
                  : "bg-[#eb7367] font-semibold header-sales-invoice rounded-md text-[white] text-[11px] pt-1 pb-1 pr-3 pl-3"
              }
              onClick={() => purchaseRoutes(data)}
            >
              {data.markasfullypaid === true ? "YES" : "NO"}
            </Badge>
          ),
          povalidDate: (
            <h1
              className="cursor-pointer header-sales-invoice"
              onClick={() => purchaseRoutes(data)}
            >
              <Badge
                className={
                  data.povalidDate && validTill > 10
                    ? "bg-[#edf6ef] text-[12px] font-label font-semibold rounded-md text-[#49a563] p-2"
                    : "bg-[#f1e7e9] text-[12px] font-label font-semibold rounded-md text-[#d01717] p-2"
                }
              >
                {data.povalidDate && validTill > 1
                  ? "Due In " + validTill + " Days"
                  : validTill == 1
                  ? "Due In " + validTill + " Day"
                  : validTill <= 0
                  ? "Expired"
                  : ""}
              </Badge>
            </h1>
          ),
          subtotalamount: data.subtotalamount,
          taxableAmonut: data.taxableAmonut,
          termsandconditions: data.termsandconditions,
          totaltax: data.totaltax,
          totaltaxableValue: data.totaltaxableValue,
          transActionType: data.transActionType,
          type: data.type,
          updatedAt: data.updatedAt,
          vendorAddress: data.vendorAddress,
          vendorCity: data.vendorCity,
          vendorId: data.vendorId,
          vendorName: (
            <h1
              className="cursor-pointer header-sales-invoice"
              onClick={() => purchaseRoutes(data)}
            >
              {data.vendorName}
            </h1>
          ),
          vendorNameValue: data.vendorName,
          action: (
            <Popover
              placement="bottom"
              trigger={"hover"}
              content={actionList}
              overlayClassName="ml-[-20px]"
            >
              <div className="cursor-pointer pr-1 pt-1">
                <MenuOutlined />
              </div>
            </Popover>
          ),
          status: (
            <Badge
              className={
                (data.status &&
                  data.status.length > 0 &&
                  data.status[0].statusName === "Active") ||
                data.status[0].statusName === "Open"
                  ? "bg-[#edf6ef] header-sales-invoice font-semibold rounded-md text-[#49a563] p-2"
                  : "bg-[#f1e7e9] header-sales-invoice font-semibold rounded-md text-[#d01717] p-2"
              }
            >
              {data.status &&
                data.status.length > 0 &&
                data.status[0].statusName}
            </Badge>
          ),
        };
      })
    );
    setTableLoading(true);
    setTimeout(() => {
      setTableLoading(false);
    }, 1000);
  };

  const handleOptionSelect = (event) => {
    const option = event.target.value;
    setSelectedOption(option);

    if (option === "Custom Range") {
      setIsModalOpen(true);
    } else {
      filterDataByDate(option);
    }
  };

  const handleApply = () => {
    if (fromDate && toDate) {
      setSelectedOption(`${fromDate} - ${toDate}`);
      setIsModalOpen(false);
      filterDataByDate("Custom Range");
      setSelectedOption("Custom Range");
    }
  };

  //page load without saving

  useBeforeUnload({
    when: !isEmpty(fromDate),
    message: "Are you sure you want to leave?",
  });

  //video
  const [open, setOpen] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleEnded = () => {
      video.currentTime = 0;
      video.play();
    };

    video.addEventListener("ended", handleEnded);

    return () => {
      video.removeEventListener("ended", handleEnded);
    };
  }, []);

  return (
    <React.Fragment>
      <div className="">
        <MetaTags>
          <title>Purchase Orders | Mbook</title>
        </MetaTags>
      </div>

      <Row className="border-solid h-[480px] rounded-sm bg-[#ffffff]">
        {/* <Skeleton.Input
          style={{
            padding: "5px",
            width: "100%",
          }}
          active={true}
          size={"large"}
        > */}
        <Col span={24}>
          <div className="font-poppins flex justify-between pl-[20px] pr-[20px] mt-4">
            <div className="flex">
              <h1
                style={{
                  fontFamily: "Poppins",
                }}
                className="text-[18px] mt-2 font-semibold"
              >
                Purchase Orders
              </h1>
              <Tooltip
                title="Tutorial video"
                placement="right"
                rootClassName="text-[10px]"
              >
                <div
                  className="cursor-pointer ml-1 mt-3"
                  onClick={() => setOpen(true)}
                >
                  <img
                    src={PlayButton}
                    alt="playButton"
                    className="w-[1.3rem] h-[1.3rem]"
                  />
                </div>
              </Tooltip>
            </div>
            {open && (
              <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50">
                <div className="bg-white p-4 rounded-lg relative">
                  <button
                    onClick={() => setOpen(false)}
                    className="absolute top-2 right-2 text-red-500"
                  >
                    ✖
                  </button>
                  <video
                    ref={videoRef}
                    // style={{ maxWidth: "100%", height: "auto" }}
                    style={{ width: "800px", objectFit: "cover" }}
                    controls
                    autoPlay
                    loop
                  >
                    <source
                      src="https://www.w3schools.com/html/mov_bbb.mp4"
                      type="video/mp4"
                    />
                    Your browser does not support the video tag.
                  </video>
                </div>
              </div>
            )}
            <div className="flex">
              <Dropdown
                menu={{
                  items,
                }}
                trigger={["click"]}
                className="mr-2 text-[#0c8ce9] rounded-md"
              >
                <Tooltip
                  title="See all your party specific reports"
                  placement="left"
                  rootClassName="text-[10px]"
                >
                  <div
                    style={{
                      border: "1px solid #9ed1f6",

                      fontFamily: "Poppins",
                    }}
                    className="border flex justify-between w-[180px] pl-3 pr-2 pt-2 pb-2 cursor-pointer"
                  >
                    <div>
                      <FileTextOutlined /> Reports
                    </div>
                    <DownOutlined />
                  </div>
                </Tooltip>
              </Dropdown>
              <Tooltip
                title="Easily add the Purchase Orders settings"
                placement="bottom"
                rootClassName="text-[10px]"
              >
                <div
                  onClick={() => setSettingsFieldModal(true)}
                  className="border rounded-md ml-3 pt-2 pb-2 pl-3 pr-3 cursor-pointer"
                >
                  <SettingOutlined />
                </div>
              </Tooltip>
            </div>
          </div>
        </Col>
        <div
          className={
            (windowDimensions.height >= 700 &&
              windowDimensions.height <= 767) ||
            (windowDimensions.height > 767 && windowDimensions.height < 830)
              ? "add-purchase-home-main-large-device bg-[white]"
              : windowDimensions.height > 830 && windowDimensions.height < 1000
              ? "add-purchase-home-extra-main-large-device bg-[white]"
              : windowDimensions.height > 1000
              ? "add-purchase-home-main-infinite-large-device bg-[white]"
              : "add-purchase-invoices-home-main bg-[white]"
          }
        >
          {/* purchase input section with bulk actions */}
          <Col span={24} className="purchase-invoice-orders mt-4">
            <Row className="purchase-invoice-filters-main ml-4">
              <div className="purchase-invoice-filters">
                {loading ? (
                  <Skeleton.Input
                    style={{
                      marginRight: "30px",
                      width: "100%",
                      height: "40px",
                    }}
                  ></Skeleton.Input>
                ) : (
                  <>
                    <Tooltip
                      rootClassName="text-[10px]"
                      title="Search by phone or name"
                      placement="bottom"
                    >
                      {searchOpen ? (
                        <div className="filter-dropdown-filters">
                          <AutoComplete
                            style={{
                              marginRight: "10px",
                            }}
                            // onClick={() => setSearchOpen(false)}
                            className="w-[100%]"
                          >
                            <Input.Search
                              size="large"
                              placeholder="Search Party"
                              style={{
                                fontFamily: "Poppins",
                              }}
                              name="search"
                              value={search}
                              onChange={(e) => handleSearch(e)}
                            />
                          </AutoComplete>
                        </div>
                      ) : (
                        <div
                          onClick={() => setSearchOpen(true)}
                          className="filter-dropdown-search-filters border rounded-md h-[40px] mr-3 pt-2 pb-2 pr-3 pl-3 cursor-pointer"
                        >
                          <SearchOutlined size={16} />
                        </div>
                      )}
                    </Tooltip>

                    <div
                      style={{
                        marginRight: "0.75rem",
                        marginLeft: searchOpen ? "0.75rem" : "0rem",
                      }}
                      // className="filter-dropdown-filters"
                    >
                      <div className="filter-dropdown-filters relative w-auto">
                        <select
                          className="filter-span w-[100%] h-[40px] p-2 border-1 rounded"
                          value={selectedOption}
                          onChange={handleOptionSelect}
                          style={{
                            fontFamily: "Poppins",
                          }}
                        >
                          {options.map((option) => (
                            <option
                              key={option}
                              value={option}
                              className="mr-2"
                            >
                              {option}
                            </option>
                          ))}
                        </select>
                      </div>
                      {/* Modal */}
                      {isModalOpen && (
                        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50">
                          <div className="bg-white p-6 rounded-lg shadow-lg w-96">
                            <h2
                              className="text-lg font-bold mb-4"
                              style={{
                                fontFamily: "Poppins",
                              }}
                            >
                              Select Date Range
                            </h2>
                            <div className="space-y-4">
                              <div className="flex flex-col">
                                <label
                                  htmlFor="from-date"
                                  className="expense-label text-sm mb-1"
                                >
                                  From
                                </label>
                                <DatePicker
                                  selected={fromDate}
                                  className={
                                    media == "sm"
                                      ? "rounded-md border border-1 h-[40px] w-[95%] mt-1 mb-2 pl-2"
                                      : media == "xs"
                                      ? "rounded-md border border-1 h-[40px] w-[95%] mt-1 mb-2 pl-2"
                                      : media == "xl" ||
                                        media == "xxl" ||
                                        media == "lg"
                                      ? "rounded-md border border-1 h-[40px] w-[95%] mt-1 mb-2 pl-2"
                                      : "rounded-md border border-1 h-[40px] w-[95%] pl-2"
                                  }
                                  toggleCalendarOnIconClick={true}
                                  icon={
                                    <BiCalendar
                                      //   size={30}

                                      className={
                                        media == "sm"
                                          ? "top-[5px] text-[16px] right-[20px] text-[#9e9e9e]"
                                          : media == "xs"
                                          ? "top-[5px] text-[16px] right-[20px] text-[#9e9e9e]"
                                          : media == "xl" ||
                                            media == "xxl" ||
                                            media == "lg"
                                          ? "top-[7px] text-[16px] right-[20px] text-[#9e9e9e]"
                                          : "top-[3px] text-[16px] right-[20px] text-[#9e9e9e]"
                                      }
                                    />
                                  }
                                  showIcon
                                  onChange={(date) => {
                                    setFromDate(date);
                                  }}
                                  placeholderText="Select Date"
                                />
                              </div>
                              <div className="flex flex-col">
                                <label
                                  htmlFor="to-date"
                                  className="text-sm mb-1 expense-label"
                                  style={{
                                    fontFamily: "Poppins",
                                  }}
                                >
                                  To
                                </label>
                                <DatePicker
                                  selected={toDate}
                                  className={
                                    media == "sm"
                                      ? "rounded-md border border-1 h-[40px] w-[95%] mt-1 mb-2 pl-2"
                                      : media == "xs"
                                      ? "rounded-md border border-1 h-[40px] w-[95%] mt-1 mb-2 pl-2"
                                      : media == "xl" ||
                                        media == "xxl" ||
                                        media == "lg"
                                      ? "rounded-md border border-1 h-[40px] w-[95%] mt-1 mb-2 pl-2"
                                      : "rounded-md border border-1 h-[40px] w-[95%] pl-2"
                                  }
                                  toggleCalendarOnIconClick={true}
                                  icon={
                                    <BiCalendar
                                      //   size={30}

                                      className={
                                        media == "sm"
                                          ? "top-[5px] text-[16px] right-[20px] text-[#9e9e9e]"
                                          : media == "xs"
                                          ? "top-[5px] text-[16px] right-[20px] text-[#9e9e9e]"
                                          : media == "xl" ||
                                            media == "xxl" ||
                                            media == "lg"
                                          ? "top-[7px] text-[16px] right-[20px] text-[#9e9e9e]"
                                          : "top-[3px] text-[16px] right-[20px] text-[#9e9e9e]"
                                      }
                                    />
                                  }
                                  showIcon
                                  onChange={(date) => {
                                    setToDate(date);
                                  }}
                                  placeholderText="Select Date"
                                />
                              </div>
                            </div>
                            <div className="flex justify-center mt-6 space-x-2">
                              <button
                                className="px-2 py-2 expense-label rounded bg-gray-200 hover:bg-gray-300"
                                onClick={() => setIsModalOpen(false)}
                              >
                                Cancel
                              </button>
                              <button
                                className="py-2 px-2 expense-label rounded bg-[blue] text-white hover:bg-blue-300"
                                onClick={handleApply}
                              >
                                Apply
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                )}

                {loading ? (
                  <Skeleton.Input
                    style={{
                      marginLeft: "30px",
                      width: "120%",
                      height: "40px",
                    }}
                  ></Skeleton.Input>
                ) : (
                  <div className="filter-dropdown-filters">
                    <Select
                      style={{
                        // width: "100%",
                        height: 40,
                        fontFamily: "Poppins",
                      }}
                      // classN
                      value={showOrders}
                      onChange={(e, options) => {
                        setShowOrders({
                          label: options.label,
                          value: e,
                        });
                        setTableLoading(true);
                        setTimeout(() => {
                          setTableLoading(false);
                        }, 1200);
                        if (e) {
                          dispatch(
                            loadPurchaseOrders(
                              e === "Show All Orders"
                                ? {
                                    organizationId: organizationId,
                                  }
                                : {
                                    organizationId: organizationId,
                                    status: e === "Show Closed Orders" ? 2 : 1,
                                  }
                            )
                          );
                        }
                      }}
                      // defaultValue={"Show Open Orders"}
                      placeholder="Select Orders"
                      options={[
                        {
                          label: "Show All Orders",
                          value: "Show All Orders",
                        },
                        {
                          label: "Show Open Orders",
                          value: "Show Open Orders",
                        },
                        {
                          label: "Show Closed Orders",
                          value: "Show Closed Orders",
                        },
                      ]}
                    />
                  </div>
                )}
              </div>
              <div
                className={
                  media == "md"
                    ? "flex purchase-invoice-actions mt-[-2px]"
                    : "flex purchase-invoice-actions"
                }
              >
                {loading ? (
                  <Skeleton.Input
                    style={{
                      paddingRight: "25px",
                      marginRight: "25px",
                      width: "90%",
                      height: "40px",
                    }}
                  ></Skeleton.Input>
                ) : (
                  <Button
                    // onClick={() => {
                    //   toast.success("purchase Created");
                    // }}
                    style={{
                      fontFamily: "Poppins",
                    }}
                    className={
                      searchOpen
                        ? "create-purchase-orders-button"
                        : "create-purchase-orders-search-button"
                    }
                  >
                    <Link
                      to={{
                        pathname: "/create-purchase-orders",
                        state:
                          purchase_order_list && purchase_order_list.length > 0
                            ? purchase_order_list.length
                            : 1,
                      }}
                    >
                      Create Purchase Orders
                    </Link>
                  </Button>
                )}
              </div>
            </Row>
          </Col>
          <Col span={24} className="pl-4 pr-4 pt-2 pb-1">
            {hasSelected ? (
              <Row className="flex justify-between mb-2">
                <Col
                  style={{
                    fontFamily: "Poppins",
                    color: "#ffffff",
                    background: "#4096ff",
                    borderRadius: "10px",
                    padding: "5px 10px",
                  }}
                  className="mb-1"
                  span={4}
                >
                  {hasSelected
                    ? `Selected ${selectedRowKeys.length} items`
                    : ""}
                </Col>
                {selectedRowKeys.length > 0 ? (
                  <Col>
                    <Tooltip title="Delete purchase orders" placement="topLeft">
                      <div
                        onClick={() => setDeletePurchaseModal(true)}
                        className={
                          "cursor-pointer border border-1 p-[8px] rounded-md"
                        }
                      >
                        <DeleteOutlined className="text-[#eb4e50] text-[16px]" />
                      </div>
                    </Tooltip>
                  </Col>
                ) : (
                  ""
                )}
              </Row>
            ) : (
              ""
            )}
          </Col>
          <Col
            span={24}
            className={
              media === "xxl"
                ? "pt-6 pr-4 pl-4 purchase-invoice-orders"
                : "pt-5 pr-4 pl-4 purchase-invoice-orders"
            }
          >
            <Table
              style={{
                overflow: "hidden",
              }}
              bordered
              columns={HeaderData}
              dataSource={
                purchaseRows &&
                purchaseRows.length > 0 &&
                !isEmpty(purchaseRows[0].vendorNameValue)
                  ? purchaseRows
                  : []
              }
              expandable={{
                expandedRowRender: expandedRowRender,
                defaultExpandAllRows: false,
                expandedRowKeys: expandedRowKeys,
                onExpand: onTableRowExpand,
                // expandIconColumnIndex: 5,
              }}
              sortDirections={"ascend"}
              loading={tableLoading ? true : false}
              showSorterTooltip={"sorter-icon"}
              rowKey={(record) => record._id}
              className="custom-header-table"
              // rowSelection={{
              //   selectedRowKeys,
              //   onSelectAll: (selectedRowKeys, selectedRows, row) => {
              //     const newSelecteds = selectedRows.map((n) => n._id);
              //     setSelectedRowKeys(newSelecteds);
              //   },
              //   onSelect: (selectedRowKey, selectedRows, row) => {
              //     const selectedIndex = selectedRowKeys.indexOf(
              //       selectedRowKey._id
              //     );
              //     let newSelecteds = [];

              //     if (selectedIndex === -1) {
              //       newSelecteds = newSelecteds.concat(
              //         selectedRowKeys,
              //         selectedRowKey._id
              //       );
              //     } else if (selectedIndex === 0) {
              //       newSelecteds = newSelecteds.concat(
              //         selectedRowKeys.slice(1)
              //       );
              //     } else if (selectedIndex === selectedRowKeys.length - 1) {
              //       newSelecteds = newSelecteds.concat(
              //         selectedRowKeys.slice(0, -1)
              //       );
              //     } else if (selectedIndex > 0) {
              //       newSelecteds = newSelecteds.concat(
              //         selectedRowKeys.slice(0, selectedIndex),
              //         selectedRowKeys.slice(selectedIndex + 1)
              //       );
              //     }
              //     setSelectedRowKeys(newSelecteds);
              //   },
              // }}
              scroll={{
                y: windowDimensions.height > 500 ? "100%" : "",

                x: 765,
              }}
            />
          </Col>
        </div>
        {/* Custom fields modal */}
        <Modal
          open={settingsFieldModal}
          title={
            <span className="font-label">Quick Purchase Orders Settings</span>
          }
          onOk={createPrefixSettings}
          closeIcon
          maskClosable={false}
          okText={"Save"}
          okButtonProps={{
            disabled: isPrefixButtonDisabled ? true : false,
          }}
          onCancel={handleCancel}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              <CancelBtn />
              <OkBtn />
            </>
          )}
        >
          <Divider
            style={{ borderWidth: "0.2px", width: "110%", marginLeft: "-24px" }}
          />
          <Col span={24}>
            <div className="w-[100%] flex justify-between mb-2 mt-[-15px]">
              <h1 className="purchase-label text-[16px]">
                Purchase Orders Prefix & Invoice Number
              </h1>
              <Switch
                value={invoiceShow}
                onChange={(checked) => setInvoiceShow(checked)}
              />
            </div>
            {invoiceShow ? (
              <Row className="mt-2">
                <Col span={8} className="pr-3">
                  <Typography className="mb-1 purchase-label">
                    Prefix
                  </Typography>

                  <Input
                    name="prefix"
                    value={purchaseData.prefix}
                    onChange={(e) => handleChange(e)}
                    placeholder="Enter Prefix"
                    className="p-2"
                  />
                  {prefixValidations === true &&
                  invoiceShow &&
                  isEmpty(purchaseData.prefix) ? (
                    <p className="text-[red] text-[12px]">
                      The Prefix field is required
                    </p>
                  ) : (
                    ""
                  )}
                </Col>
                <Col span={8}>
                  <Typography className="mb-1 purchase-label">
                    Sequence Number
                  </Typography>

                  <Input
                    name="seqNo"
                    value={purchaseData.seqNo}
                    onChange={(e) => handleChange(e)}
                    placeholder="Enter Seq No"
                    className="p-2"
                  />
                  {prefixValidations === true &&
                  invoiceShow &&
                  isEmpty(purchaseData.seqNo) ? (
                    <p className="text-[red] text-[12px]">
                      The seq no field is required
                    </p>
                  ) : (
                    ""
                  )}
                </Col>
                <Col span={24} className="mt-2">
                  <Typography className="mb-1 purchase-label">
                    Purchase Invoice Number:{" "}
                    {purchaseData.prefix
                      ? purchaseData.prefix + "" + purchaseData.seqNo
                      : ""}
                  </Typography>
                </Col>
              </Row>
            ) : (
              ""
            )}
          </Col>

          <Divider
            style={{ borderWidth: "0.2px", width: "110%", marginLeft: "-24px" }}
          />
        </Modal>
      </Row>
      {/* Delete purchase modal */}

      <Modal
        open={deletePurchaseModal}
        onOk={() => {
          deletePurchaseOrders();
        }}
        closeIcon
        maskClosable={false}
        okText={`Delete ${
          selectedRowKeys.length > 0 ? selectedRowKeys.length : ""
        } PO`}
        cancelText={"Cancel"}
        okButtonProps={{
          disabled: isButtonDisabled ? true : false,
        }}
        okType="danger"
        onCancel={() => setDeletePurchaseModal(false)}
        height={300}
        footer={(_, { OkBtn, CancelBtn }) => (
          <div className="text-center flex justify-center">
            <CancelBtn />
            <div className="ml-3">
              <OkBtn />
            </div>
          </div>
        )}
      >
        <div className="text-center w-[100%] p-7">
          <ExclamationCircleOutlined className="mb-2 text-center text-[#f1c40f] font-bold text-[44px]" />
          <h1 className="font-label text-center text-[16px] font-bold">
            Are you sure you want to delete these purchase?
          </h1>
          <p className="font-label text-center text-[13px] mt-2">
            The selected purchase will be deleted from the purchase Inventory.
            Once deleted you will not be able to restore these purchase.
          </p>
        </div>
      </Modal>
      <Prompt
        when={!isEmpty(fromDate)}
        message="Are you sure you want to leave?"
      />
      <ToastContainer
        autoClose={2000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
      />
    </React.Fragment>
  );
};

export default PurchaseOrders;
