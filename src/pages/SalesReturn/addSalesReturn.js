/* eslint eqeqeq: "off" */
import React, { useEffect, useRef, useState } from "react";
import MetaTags from "react-meta-tags";
import {
  Checkbox,
  Col,
  Divider,
  Input,
  Modal,
  Row,
  Tooltip,
  Typography,
  Switch,
  AutoComplete,
  Select,
  Upload,
  Button,
  Image,
  Skeleton,
} from "antd";
import { toast, ToastContainer } from "react-toastify";
import qrCodeLogo from "../../assets/images/barcode-placeholder.svg";
import DatePicker from "react-datepicker";
import { PiBarcodeBold } from "react-icons/pi";
import {
  SettingOutlined,
  PlusOutlined,
  CloseCircleOutlined,
  PlusCircleFilled,
  DownOutlined,
  ArrowLeftOutlined,
  ArrowDownOutlined,
  InfoCircleOutlined,
  ExclamationCircleOutlined,
  DeleteOutlined,
  SearchOutlined,
  SaveFilled,
} from "@ant-design/icons";
import PropTypes from "prop-types";
import { isEmpty, isUndefined } from "lodash";
import { useHistory } from "react-router-dom";
import moment from "moment";
import { BiCalendar, BiQrScan } from "react-icons/bi";
import axios from "axios";
import useBeforeUnload from "../../components/Prompting";
import "./index.css";
import { useDispatch, useSelector } from "react-redux";
import SimpleReactValidator from "simple-react-validator";
import {
  loadSalesInvoice,
  loadSalesInvoiceRecordsMetaData,
  loadSalesLinkInvoices,
} from "../../store/sales-return/actions";
import {
  createPartiesList,
  loadParties,
  updatePartiesList,
} from "../../store/parties/actions";
import "react-datepicker/dist/react-datepicker.css";
import api from "../../helpers";
import {
  loadFinancialYearList,
  loadPrefixSettingsList,
} from "../../store/expenses/actions";
import {
  loadItems,
  loadCategory,
  createCategoryList,
} from "../../store/items/actions";
import useMedia from "use-media-antd-query";
import { loadPartyAccountList } from "../../store/payment-in/actions";
import CreateItems from "../Items/items";

const CreateSalesReturn = (props) => {
  const history = useHistory();
  const media = useMedia();
  const dispatch = useDispatch();
  const { Option } = Select;
  //organisation id from login response
  const userName = localStorage.getItem("authData");

  const userNameDetails = JSON.parse(userName);

  const organizationId = !isEmpty(userNameDetails)
    ? userNameDetails.user.organizations[0].organizationId
    : "";
  const organizationName = !isEmpty(userNameDetails)
    ? userNameDetails.user.organizations[0].organizationName
    : "";
  const poNoValue =
    props && !isEmpty(props.state) && props.state ? props.state : "1";
  const userId = !isEmpty(userNameDetails) ? userNameDetails.user._id : "";

  const salesReturnList = { organizationId: organizationId };

  //validations
  const simpleValidator = useRef(new SimpleReactValidator());
  const [, forceUpdate] = useState();
  //initial loading states

  const [additionalOptions, setAdditionalOptions] = useState([]);
  const [discount, setDiscount] = useState([]);
  const [partyMode, setPartyMode] = useState("");
  const [autoRoundOffMethod, setAutoRoundOffMethod] = useState([]);
  const [poDate, setPoDate] = useState("");
  const [poNo, setPoNo] = useState("");
  const [linkInvoices, setLinkInvoices] = useState([]);
  const [selectedInvoices, setSelectedInvoices] = useState("");
  const [returnId, setReturnId] = useState("");
  const [orgInvoiceNo, setOrgInvoiceNo] = useState("");
  const [fullyPaid, setFullyPaid] = useState("");
  const [amountPaidList, setAmountPaidList] = useState([]);
  const [amountPaid, setAmountPaid] = useState("");
  const [accountDetails, setAccountDetails] = useState([]);
  const [updatePreviewImage, setUpdatePreviewImage] = useState("");
  const [open, setOpen] = useState(false);

  const updatedData =
    linkInvoices && selectedInvoices !== undefined && selectedInvoices !== ""
      ? selectedInvoices
      : props.location && props.location.state
      ? props.location.state.salesInvoiceData
      : "";
  const pageMode =
    props.location && props.location.state ? props.location.state.mode : "";
  console.log(pageMode, "pageMode");
  console.log(updatedData, "updatedData");

  //Initial load
  const salesPrefixList = {
    organizationId: organizationId,
    isType: "isSalesReturn",
  };
  const poDateValue = moment().format("YYYY-MM-DD");
  const poDateUpdated =
    updatedData !== undefined && pageMode === "Edit"
      ? moment(updatedData.salesreturninvoiceDate).format("YYYY-MM-DD")
      : "";

  useEffect(() => {
    setAdditionalOptions({
      value: "No Tax Applicable",
      label: "No Tax Applicable",
    });
    setDiscount({
      value: "Display After Tax",
      label: "Display After Tax",
    });
    setAmountPaidList({
      label: "Cash",
      value: "66c9bd5ab3fca462ca48a87e",
    });
    setAutoRoundOffMethod({ value: "add", label: "+ Add" });
    if (poNoValue) {
      setPoNo(poNoValue);
    }
    setTimeout(() => {
      if (pageMode === "Edit") {
        setPoDate(poDateUpdated);
      } else {
        setPoDate(poDateValue);
      }
    }, 500);
    dispatch(loadSalesInvoiceRecordsMetaData());
    dispatch(loadFinancialYearList());
    dispatch(loadPrefixSettingsList(salesPrefixList));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePoDateChange = (date) => {
    setPoDate(date);
  };

  //reducer state
  const { parties_list = [] } = useSelector((state) => state.Parties);
  const { financial_year_list = [], prefix_settings_list = [] } = useSelector(
    (state) => state.Expenses
  );
  const { party_account_list = [] } = useSelector((state) => state.PaymentIn);
  const { recordsMetaData = {}, link_sales_invoices = [] } = useSelector(
    (state) => state.SalesReturn
  );
  const { organization_list = [] } = useSelector((state) => state.Organisation);
  const { items_list = [], category_list = [] } = useSelector(
    (state) => state.Items
  );
  const stateId =
    organization_list &&
    organization_list !== undefined &&
    organization_list.stateId !== undefined
      ? organization_list.stateId
      : "";
  console.log(stateId, "stateId");
  const financialyearId =
    financial_year_list && financial_year_list.length > 0
      ? financial_year_list[0]._id
      : "";

  const categoryOptions =
    category_list.length > 0
      ? category_list.map((c) => {
          return {
            label: c.categoryName,
            shortCode: c.shortCode,
            value: c._id,
          };
        })
      : [];
  const invoiceData =
    link_sales_invoices.length > 0
      ? link_sales_invoices.map((c) => {
          return {
            number:
              // c.prefixName !== undefined
              //   ? c.prefixName + "" + c.salesinvoiceNo
              //   :
              c.salesinvoiceNo,
            amount: c.totalAmount,
            label:
              // c.prefixName !== undefined
              //   ? c.prefixName + "" + c.salesinvoiceNo
              //   :
              c.salesinvoiceNo,
            date: c.salesinvoiceDate
              ? moment(c.salesinvoiceDate).format("DD/MM/YYYY")
              : "-",
            value: c._id,
          };
        })
      : [];

  const partyAccountOptions =
    party_account_list && party_account_list.length > 0
      ? party_account_list.map((data) => {
          return {
            accountName: data.accountName,
            openingBalance: data.openingBalance,
            asOfDate: data.asOfDate,
            accountNumber: data.accountNumber,
            bankName: data.bankName,
            bankBranch: data.bankBranch,
            ifscCode: data.ifscCode,
            accountHolderName: data.accountHolderName,
            upiId: data.upiId,
            label:
              data.accountNumber == "" && !isEmpty(data.accountName) ? (
                <h1 className="text-[12px] text-[#4096ffba]">
                  {data.accountName}
                </h1>
              ) : !isEmpty(data.accountNumber) && !isEmpty(data.accountName) ? (
                <>
                  <h1 className="text-[12px]">{data.accountName}</h1>
                  <p className="text-[12px] text-[#4096ffba] mt-[-7px]">
                    {data.accountNumber}
                  </p>
                </>
              ) : (
                ""
              ),
            value: data._id,
          };
        })
      : [];
  const partyAccountList =
    partyAccountOptions && partyAccountOptions.length > 0
      ? partyAccountOptions.filter(
          (data) => data.accountName !== ""
          // && data.accountNumber !== ""
        )
      : [];

  const [partyModalData, setPartyModalData] = useState({
    mobile: "",
    partyName: "",
    cityName: "",
    gstIn: "",
    billingAddress: "",
    totalAddress: "",
    state: "",
    billingCityName: "",
    billingAddressValue: "",
    totalBillingAddress: "",
    billingState: "",
    vendorId: "",
    partyId: "",
    _id: "",
  });

  const handleModalChange = (e) => {
    // setPartyModalData({
    //   ...partyModalData,
    //   [e.target.name]: e.target.value,
    // });
    const { name, value } = e.target;

    const validationRules = {
      // mobileNumber: /^[0-9]*$/, // Only numeric characters allowed
      mobile: /^[0-9]\d*\.?\d*$/,
    };
    if (validationRules[name]) {
      if (validationRules[name].test(value) || value === "") {
        setPartyModalData({
          ...partyModalData,
          [name]: value,
        });
      }
    } else {
      setPartyModalData({
        ...partyModalData,
        [name]: value,
      });
    }
  };

  //party vendor state modal section
  const [sameAs, setSameAs] = useState("");
  const [stateData, setStateData] = useState([]);
  const [pincode, setPincode] = useState("");
  const [billingStateData, setBillingStateData] = useState([]);
  const [billingPincode, setBillingPincode] = useState("");
  const [partyModal, setPartyModal] = useState(false);
  const [linkedModal, setLinkedModal] = useState(false);
  const [createPartyModal, setCreatePartyModal] = useState(false);
  const [addAddressShow, setAddAddressShow] = useState(false);
  const [addGstShow, setAddGstShow] = useState(false);

  //parties rows
  const [vendorRows, setVendorRows] = useState([
    {
      partyName: "",
      partyNameValue: "",
      partyCode: "",
      mobileNo: "",
      billingAddress: [],
      shippingAddress: [],
      openingbalanceType: "",
      _id: "",
      state: "",
      currentBalance: "",
      status: "",
    },
  ]);

  const vendorDataTable =
    parties_list && parties_list.length > 0
      ? parties_list.map((data, index) => {
          return {
            index: index + 1,
            billingAddress: data.billingAddress,
            shippingAddress: data.shippingAddress,
            _id: data._id,
            creditBalance: data.creditBalance,
            mobileNo: data.mobileNo,
            currentBalance: data.currentBalance,
            openingbalanceType: data.openingbalanceType,
            partyName: data.partyName ? data.partyName : "",
            creditLimit: data.creditLimit ? data.creditLimit : "--",
            displayName: data.displayName ? data.displayName : "--",
            status: data.status,
            updatedAt: data.updatedAt,
          };
        })
      : [];

  useEffect(() => {
    if (vendorDataTable && vendorDataTable.length > 0) {
      setVendorRows(vendorDataTable);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parties_list]);

  //data table
  const [search, setSearch] = useState("");
  const [tableLoading, setTableLoading] = useState(false);

  const handleSearch = (event) => {
    const filteredRows = vendorDataTable
      .filter((row) =>
        row.partyName.toLowerCase().includes(event.target.value.toLowerCase())
      )
      .filter((item, index, self) => self.indexOf(item) === index); // Remove duplicates

    setSearch(event.target.value);
    setVendorRows(filteredRows);
    setTableLoading(true);
    setTimeout(() => {
      setTableLoading(false);
    }, 2000);
  };

  const purchasePartyData = {
    organizationId: organizationId,
    partyName: partyModalData.partyName,
    mobileNo: partyModalData.mobile ? partyModalData.mobile : "",

    placeofSupply: partyModalData.cityName ? partyModalData.cityName : "",

    billingAddress: [
      {
        address1: partyModalData.billingAddress,
        // address2: "Suite 456",
        country: "India",
        state: stateData,
        pincode: pincode,
        city: partyModalData.cityName,
      },
    ],
    createdBy: userId,
  };

  const purchasePartyObj = Object.keys(purchasePartyData).forEach(
    (k) => !purchasePartyData[k] && delete purchasePartyData[k]
  );
  const purchaseUpdatePartyData = {
    vendorId: partyModalData._id,
    organizationId: organizationId,
    partyName: partyModalData.partyName,
    mobileNo: partyModalData.mobile ? partyModalData.mobile : "",

    placeofSupply: partyModalData.cityName ? partyModalData.cityName : "",

    billingAddress: [
      {
        address1: partyModalData.billingAddressValue,
        // address2: "Suite 456",
        country: "India",
        state: billingStateData,
        pincode: billingPincode,
        city: partyModalData.billingCityName,
      },
    ],
    createdBy: userId,
  };

  const purchaseUpdatePartyObj = Object.keys(purchaseUpdatePartyData).forEach(
    (k) => !purchaseUpdatePartyData[k] && delete purchaseUpdatePartyData[k]
  );

  const [validations, setValidations] = useState(false);
  //create items list
  const createPartiesApi = () => {
    if (
      !isEmpty(partyModalData.partyName) &&
      !isEmpty(partyModalData.billingAddress) &&
      !isEmpty(partyModalData.mobile)
    ) {
      dispatch(createPartiesList(purchasePartyData));

      setTimeout(() => {
        dispatch(loadParties(salesReturnList));
        toast.success("Customer Added Successfully");
        setCreatePartyModal(false);
        setValidations(false);
        console.log(purchasePartyObj, "purchasePartyObj");
        console.log(purchaseUpdatePartyObj, "purchaseUpdatePartyObj");
      }, 2000);
    } else {
      setValidations(true);
    }
  };
  //create items list
  const updatePartiesApi = () => {
    if (!isEmpty(partyModalData.partyName)) {
      // if (simpleValidator.current.allValid()) {
      dispatch(updatePartiesList(purchaseUpdatePartyData));

      setTimeout(() => {
        dispatch(loadParties(salesReturnList));
        toast.success("Customer Updated Successfully");
        setCreatePartyModal(false);
      }, 2000);
    } else {
      setValidations(true);
    }
  };

  //purchase State values
  const [notesOpen, setNotesOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [additionalChargesOpen, setAdditionalChargesOpen] = useState(false);
  const [discountOpen, setDiscountOpen] = useState(false);
  const [autoRoundOff, setAutoRoundOff] = useState(false);
  const [removeLinkInvoices, setRemoveLinkInvoices] = useState(false);

  const [notes, setNotes] = useState("");
  const [termsConditions, setTermsConditions] = useState("");

  const [totalSectionData, setTotalSectionData] = useState({
    chargesData: "",
    additionalCharges: "",
    discountPercent: "",
    discountAmount: "",
    autoRoundOffValue: "",
    amountPaid: "",
    totalAmount: "",
    tcsTaxName: "",
    tcsSectionName: "",
    siId: "",
    tcsRatePercent: "",
    tdsTaxName: "",
    tdsSectionName: "",
    tdsRatePercent: "",
    chargeId: "",
  });

  const handlePurchaseChange = (e) => {
    const { name, value } = e.target;

    const validationRules = {
      // mobileNumber: /^[0-9]*$/, // Only numeric characters allowed
      discountPercent: /^[0-9]\d*\.?\d*$/,
      discountAmount: /^\d*\.?\d*$/,
      autoRoundOffValue: /^\d*\.?\d*$/,
      totalAmount: /^\d*\.?\d*$/,
    };
    if (validationRules[name]) {
      if (validationRules[name].test(value) || value === "") {
        setTotalSectionData({
          ...totalSectionData,
          [name]: value,
        });
      }
    } else {
      setTotalSectionData({
        ...totalSectionData,
        [name]: value,
      });
    }

    if (name === "discountPercent") {
      let percent = value !== "" ? parseFloat(value) : 0;
      percent = Math.min(Math.max(percent, 0), 100);
      const discountPercentageValue =
        totals.totalAmount && percent
          ? parseFloat((totals.totalAmount * percent) / 100)
          : 0;
      setTotalSectionData({
        ...totalSectionData,
        [name]: percent,
        discountAmount:
          discountPercentageValue !== ""
            ? discountPercentageValue.toFixed(2)
            : 0,
      });
      if (discount && discount.value === "Display Before Tax") {
        setItemSelectedRows(calculateRows(discountPercentageValue, percent));
      }
    }
    if (name === "discountAmount") {
      let amount = value;
      amount = Math.min(Math.max(amount, 0), totals.totalAmount);

      const discountAmountValue =
        totals.totalAmount && amount
          ? parseFloat(100 * (amount / totals.totalAmount))
          : 0;

      setTotalSectionData({
        ...totalSectionData,
        [name]: amount,
        discountPercent:
          discountAmountValue !== "" ? discountAmountValue.toFixed(2) : 0,
      });
      if (discount && discount.value === "Display Before Tax") {
        setItemSelectedRows(calculateRows(amount, discountAmountValue));
      }
    }
  };

  //Item create modal

  const [purchasePriceModal, setPurchasePriceModal] = useState(false);
  const [itemModal, setItemModal] = useState(false);
  const [createItemModal, setCreateItemModal] = useState(false);
  const [scanQrModal, setScanQrModal] = useState(false);
  const [itemCategory, setItemCategory] = useState([]);
  const [expandable, setExpandable] = useState(false);
  const [serialModal, setSerialModal] = useState(false);
  const [quantityShow, setQuantityShow] = useState(false);
  const [pageRender, setPageRender] = useState(false);
  const [batchDetailsArray, setBatchDetailsArray] = useState([]);

  const handleClose = (data) => {
    setCreateItemModal(data);
  };
  //Serialisation
  const [serialOpenStock, setSerialOpenStock] = useState("");
  const [serialData, setSerialData] = useState([
    {
      serialNo: "",
    },
  ]);

  const addSerialData = () => {
    setSerialData([
      ...serialData,
      {
        serialNo: "",
      },
    ]);
    // setSerialDataAdd(true);
    setPageRender(!pageRender);
  };

  const removeSerialData = (index) => {
    const array = serialData;
    if (index !== 0) {
      if (index > -1) {
        array.splice(index, 1);
        setSerialOpenStock(array.length);
        // if (array.length === 1) {
        //   setSerialData([
        //     ...serialData,
        //     {
        //       serialNo: "",
        //     },
        //   ]);
        // }
      }
    }
    setPageRender(!pageRender);
  };

  const handleSerialDataChange = (e, name, index) => {
    var fieldList = serialData;
    if (name === "serialNo") {
      fieldList[index][name] = e.target.value;
      setSerialData(fieldList);

      // if (fieldList.length > 0 && !isEmpty(fieldList[0].serialNo)) {
      setSerialOpenStock(fieldList.length);
      // }
      setPageRender(!pageRender);
    }
  };

  //Search parties
  const [renderPage, setRenderPage] = useState(false);

  //item selected rows
  const [itemSearch, setItemSearch] = useState("");
  const [serialDetailsArray, setSerialDetailsArray] = useState([]);
  const [serialDetailsRows, setSerialDetailsRows] = useState([]);
  const [itemCategoryModal, setItemCategoryModal] = useState(false);

  const handleItemSearch = (event) => {
    const filteredRows = itemsDataTable
      .filter((row) =>
        row.itemNameValue
          .toLowerCase()
          .includes(event.target.value.toLowerCase())
      )
      .filter((item, index, self) => self.indexOf(item) === index); // Remove duplicates
    // .filter((item) =>
    console.log(serialDetailsRows, "serialDetailsRows");
    //   item.toLowerCase().includes(search.toLowerCase()) // Case-insensitive match
    // )
    setItemSearch(event.target.value);
    setSerialDetailsRows(event.target.value);
    setItemRows(filteredRows);
  };

  const [itemRows, setItemRows] = useState([
    {
      itemName: "",
      ramId: "",
      ramName: "",
      itemChecked: "",
      itemNameValue: "",
      itemDescription: "",
      itemCode: "",
      isWithTax: "",
      isWithoutTax: "",
      salesPrice: "",
      purchasePrice: "",
      salesPriceValue: "",
      discountPrice: "",
      discountPercentage: "",
      taxPercentageValue: "",
      taxValue: "",
      totalAmount: "",
      categoryId: "",
      categoryName: "",
      stockQTY: "",
      quantityCount: 0,
      quantityCountValue: 0,
      createdAt: "",
      createdBy: "",
      customFields: "",
      taxPercentageId: "",
      taxPercentageName: "",
      image: "",
      isProduct: "",
      hsnCode: "",
      isService: "",
      measuringId: "",
      serialDetails: [],
      batchDetails: [],
      serialMeasuringId: "",
      updatedAt: "",
      itemUpdateId: "",
      _id: "",
      itemId: "",
      index: "",
      action: "",
      status: "",
    },
  ]);

  const [itemSelectedRows, setItemSelectedRows] = useState([
    {
      itemName: "",
      ramId: "",
      itemId: "",
      ramName: "",
      itemChecked: "",
      itemNameValue: "",
      itemDescription: "",
      itemCode: "",
      isWithTax: "",
      isWithoutTax: "",
      salesPrice: "",
      purchasePrice: "",
      salesPriceValue: "",
      discountPrice: "",
      discountPercentage: "",
      taxPercentageValue: "",
      taxValue: "",
      totalAmount: "",
      categoryId: "",
      categoryName: "",
      stockQTY: "",
      quantityCount: 0,
      quantityCountValue: 0,
      createdAt: "",
      createdBy: "",
      customFields: "",
      taxPercentageId: "",
      taxPercentageName: "",
      image: "",
      isProduct: "",
      hsnCode: "",
      isService: "",
      measuringId: "",
      serialDetails: [],
      batchDetails: [],
      serialMeasuringId: "",
      updatedAt: "",
      itemUpdateId: "",
      _id: "",
      index: "",
      action: "",
      status: "",
    },
  ]);

  const itemsDataTable =
    items_list && items_list.length > 0
      ? items_list.map((data, index) => {
          const gstPercentage =
            data.gstPercentageName !== null
              ? data.gstPercentageName.replace(/^%|%$/g, "")
              : 0;
          return {
            index: index + 1,
            itemName: data.itemName,
            itemNameValue: data.itemName,
            itemChecked: "",
            itemDescription: "",
            isChecked: data.isChecked,
            taxPercentageValue: gstPercentage,
            _id: data._id,
            itemId: data._id,
            itemCode: data.itemCode ? data.itemCode : "--",
            salesPrice: data.salesPrice ? data.salesPrice : "",
            salesPriceValue: data.salesPrice ? data.salesPrice : "",
            purchasePrice: data.purchasePrice
              ? parseFloat(data.purchasePrice).toFixed(2)
              : "",
            isWithTax: data.withTax === true ? true : false,
            isWithoutTax: data.withTax === false ? true : false,
            stockQTY: data.noofStock ? data.noofStock : "--",
            batchDetails: data.batchDetails,
            createdAt: data.createdAt,
            createdBy: data.createdBy,
            customFields: data.customFields,
            categoryId: data.categoryId,
            itemUpdateId: "",
            categoryName: data.categoryName,
            taxPercentageId:
              data.gstPercentageId !== null ||
              data.gstPercentageId !== undefined
                ? data.gstPercentageId
                : "66f68f17cf8942d1531c55f4",
            taxPercentageName:
              data.gstPercentageName !== null ||
              data.gstPercentageName !== undefined
                ? data.gstPercentageName
                : "0%",
            serialMeasuringId: data.serialMeasuringId,
            serialMeasuringName: data.serialMeasuringName,
            image: data.image,
            itemCodeValue: data.itemCode,
            // salesPriceValue: data.salesPrice,
            purchasePriceValue: data.purchasePrice,
            quantityCount: data.quantityCount ? data.quantityCount : 0,
            quantityCountValue: data.quantityCount ? data.quantityCount : 0,
            // quantityCount: data.noofStock,
            categoryIdValue: data.categoryId,
            hsnCode: data.HSNCode,
            descriptionValue: data.description,
            isProduct: data.isProduct,
            isService: data.isService,
            measuringId: data.measuringId,
            description: data.description,
            serialDetails:
              data.serialDetails && data.serialDetails.length > 0
                ? data.serialDetails
                    // .filter(
                    //   (serialDetails) =>
                    //     serialDetails && serialDetails.soldStatus === "sold"
                    // )
                    .map((serial) => {
                      return {
                        isChecked: false,
                        _id: serial._id,
                        serialStatus: serial.serialStatus,
                        date: serial.dateCreated,
                        serialNo: serial.serialNo,
                      };
                    })
                : [],
            updatedAt: data.updatedAt,
            ramId: "",
            ramName: "",
            status: data.status,
          };
        })
      : [];

  useEffect(() => {
    if (itemsDataTable && itemsDataTable.length > 0) {
      setItemRows(itemsDataTable);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items_list]);

  const [itemCreated, setItemCreated] = useState(false);
  const handleItemCreate = (data) => {
    setItemCreated(data);
  };
  //api loader
  useEffect(() => {
    if (itemCreated === true) {
      setItemCreated(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemCreated]);

  // Helper function to calculate rows
  const calculateRows = (mainDiscountAmount, percent) => {
    const totalPriceItem =
      (itemSelectedRows &&
        itemSelectedRows.length > 0 &&
        itemSelectedRows[0].salesPrice !== "" &&
        itemSelectedRows.reduce(
          (sum, row) =>
            parseFloat(
              Number(sum) + Number(row.salesPrice * row.quantityCount)
            ),
          0
        )) ||
      1;
    return itemSelectedRows.map((row) => {
      const quantityValue =
        row.quantityCount !== undefined ? row.quantityCount : 0;
      const price =
        row.quantityCount > 0
          ? parseFloat(row.salesPrice * quantityValue)
          : Number(row.salesPrice || 0);
      // const priceValue = price;
      const taxRate =
        row.taxPercentageValue !== "" ? Number(row.taxPercentageValue || 0) : 0;

      // Default values
      let discountAmount = 0;
      let discountPercentage = 0;
      let amount = 0;
      // If there's no discount, skip discount math
      if (mainDiscountAmount > 0) {
        const rowShare = parseFloat(price / totalPriceItem);
        discountAmount = parseFloat(rowShare * mainDiscountAmount);

        // Clamp to max price
        if (discountAmount > price) discountAmount = price;

        discountPercentage = parseFloat(percent);
        if (discountPercentage > 100) discountPercentage = 100;
      }

      const discountedPrice = parseFloat(price - discountAmount);
      const tax = parseFloat((discountedPrice * taxRate) / 100);
      amount = discountedPrice + tax;

      return {
        ...row,
        discountPrice: discountAmount.toFixed(2),
        discountPercentage: discountPercentage.toFixed(2),
        totalAmount: Math.max(amount, 0).toFixed(2), // Ensure non-negative
        taxValue: tax,
        taxPercentageName: taxRate,
      };
    });
  };

  const discountAmountMandatory =
    itemSelectedRows && itemSelectedRows.length > 0
      ? itemSelectedRows.filter((data) => data.discountPrice > 1)
      : [];

  //handle item rows change
  const handleItemChange = (e, name, index, data) => {
    const itemList = itemRows;
    if (name == "itemChecked") {
      itemList[index][name] = e.target.checked;
      setItemRows(itemList);
      setRenderPage(!renderPage);

      const selectedIndex = itemSelectedRows.indexOf(data);
      let newSelecteds = [];
      if (e.target.checked === true) {
        if (selectedIndex === -1) {
          newSelecteds = newSelecteds.concat(itemSelectedRows, data);
        }
      } else {
        newSelecteds = newSelecteds.concat(itemSelectedRows.slice(0, -1));
      }

      const itemSelectedFilteredRows =
        newSelecteds && newSelecteds.length > 0
          ? newSelecteds.filter((data) => !isEmpty(data.itemName))
          : [];

      const itemSelectedArrays =
        newSelecteds &&
        itemSelectedFilteredRows &&
        itemSelectedFilteredRows.length > 0
          ? itemSelectedFilteredRows.map((data, index) => {
              const discountedPrice =
                data.isWithTax == true &&
                data.quantityCount !== undefined &&
                data.salesPrice
                  ? data.quantityCount * data.salesPriceValue
                  : data.quantityCount !== undefined && data.salesPrice
                  ? data.quantityCount * data.salesPrice
                  : data.quantityCount == undefined && data.salesPrice
                  ? data.salesPrice
                  : 0;
              const discountPriceValue =
                data.discountPrice !== "" ? Number(data.discountPrice) : 0;
              const totalPriceData =
                data.discountPrice !== "" && data.discountPrice > 0
                  ? parseFloat(discountedPrice - discountPriceValue)
                  : discountedPrice;
              const taxPercentageName =
                data.taxPercentageValue !== ""
                  ? data.taxPercentageValue
                  : data.taxPercentageName == "None" ||
                    data.taxPercentageName == "Exempted"
                  ? 0
                  : data.taxPercentageName !== ""
                  ? data.taxPercentageName
                  : 0;
              const percentageValue = parseFloat(
                totalPriceData * taxPercentageName
              );

              const gstInclusion = Number(100) + Number(taxPercentageName);

              const totalSetAmountData =
                taxPercentageName !== undefined && data.isWithoutTax == true
                  ? parseFloat(percentageValue / 100)
                  : taxPercentageName !== undefined && data.isWithTax == true
                  ? Number(percentageValue) / Number(gstInclusion).toFixed(2)
                  : "";
              const salesPrice =
                data.isWithTax == true
                  ? parseFloat(
                      data.quantityCount * data.salesPriceValue -
                        totalSetAmountData
                    )
                  : data.isWithoutTax == true
                  ? data.salesPrice
                  : data.salesPrice;
              const totalPrice =
                totalSetAmountData !== undefined && data.isWithoutTax == true
                  ? parseFloat(totalPriceData)
                  : data.isWithTax == true && totalSetAmountData !== undefined
                  ? Number(salesPrice) + Number(totalSetAmountData)
                  : totalPriceData;
              const taxPercentageValue = data.taxPercentageValue
                ? data.taxPercentageValue
                : data.taxPercentageName.replace(/^%|%$/g, "");
              return {
                index: index + 1,
                itemName: data.itemName,
                itemNameValue: data.itemName,
                itemChecked: true,
                itemDescription: data.itemDescription,
                _id: data._id,
                itemId: data._id,
                itemCode: data.itemCode ? data.itemCode : "--",
                salesPrice: data.salesPrice ? salesPrice : "",
                isWithTax: data.isWithTax ? data.isWithTax : "",
                isWithoutTax: data.isWithoutTax ? data.isWithoutTax : "",
                purchasePrice: data.purchasePrice ? data.purchasePrice : "",
                stockQTY: data.noofStock ? data.noofStock : "--",
                batchDetails: data.batchDetails,
                createdAt: data.createdAt,
                createdBy: data.createdBy,
                ramId: data.ramId,
                ramName: data.ramName,
                customFields: data.customFields,
                categoryId: data.categoryId,
                categoryName: data.categoryName,
                categoryNameValue: data.categoryName,
                taxPercentageId: data.taxPercentageId,
                taxPercentageName: data.taxPercentageName,
                taxPercentageValue:
                  data.taxPercentageName !== null ? taxPercentageValue : 0,
                serialMeasuringId: data.serialMeasuringId,
                serialMeasuringName: data.serialMeasuringName,
                image: data.image,
                itemCodeValue: data.itemCode,
                salesPriceValue: data.salesPrice,
                purchasePriceValue: data.purchasePrice,
                discountPrice: !isUndefined(data.discountPrice)
                  ? data.discountPrice
                  : 0,
                discountPercentage: !isUndefined(data.discountPercentage)
                  ? data.discountPercentage
                  : 0,
                taxPercentage: data.taxPercentage,
                taxValue: totalSetAmountData,
                totalAmount: totalPrice,
                quantityCount:
                  e.target.checked === true
                    ? 1
                    : data.quantityCount
                    ? data.quantityCount
                    : "",
                quantityCountValue:
                  e.target.checked === true
                    ? 1
                    : data.quantityCount
                    ? data.quantityCount
                    : "",
                categoryIdValue: data.categoryId,
                hsnCode: data.hsnCode,
                descriptionValue: data.description,
                isProduct: data.isProduct,
                isService: data.isService,
                measuringId: data.measuringId,
                description: data.description,
                serialDetails: data.serialDetails,
                updatedAt: data.updatedAt,
                status: data.status,
              };
            })
          : [];

      setItemSelectedRows(itemSelectedArrays);
    }
  };

  const removeItemsData = (index) => {
    const array = [...itemSelectedRows];
    array.splice(index, 1); // Remove the row at the specified index
    setItemSelectedRows(array);
    if (linkInvoices && selectedInvoices !== undefined) {
      setRemoveLinkInvoices(true);
      setTimeout(() => {
        setRemoveLinkInvoices(false);
      }, 1200);
    }
    setPageRender(!pageRender);
  };

  const selectedSerialArray =
    serialDetailsArray && itemRows && itemRows.length > 0
      ? itemRows.find((data) => data.index === serialDetailsArray.index)
      : [];

  const handleSerialCheckboxChange = (itemIndex, serialIndex) => {
    // setItemRows((prevItems) => {
    // const updatedItems = [...itemRows];

    // const item =
    //   updatedItems && updatedItems.find((data) => data.index === itemIndex);

    // const serial = item && item.serialDetails[serialIndex];

    // // Toggle isChecked safely
    // serial.isChecked = !serial.isChecked;

    // // Count checked serials
    // const checkedCount = item.serialDetails.filter((s) => s.isChecked).length;

    // // Update quantityCount
    // item.quantityCount = checkedCount;
    const updatedItems = itemRows.map((item) => {
      if (item.index !== itemIndex) return item;

      const updatedSerialDetails = item.serialDetails.map((serial, idx) => {
        if (idx !== serialIndex) return serial;
        return { ...serial, isChecked: !serial.isChecked };
      });

      const checkedCount = updatedSerialDetails.filter(
        (s) => s.isChecked
      ).length;

      return {
        ...item,
        serialDetails: updatedSerialDetails,
        quantityCount: checkedCount,
      };
    });
    setItemRows(updatedItems);
    const updatedItem = updatedItems.find((i) => i.index === itemIndex);
    const itemSelectedArrays =
      updatedItem && [updatedItem].length > 0
        ? [updatedItem].map((data, index) => {
            const discountedPrice =
              serialOpenStock && data.salesPrice && data.isWithTax == true
                ? serialOpenStock * Number(data.salesPriceValue)
                : serialOpenStock && data.salesPrice
                ? serialOpenStock * Number(data.salesPrice)
                : serialOpenStock == undefined && data.salesPrice
                ? Number(data.salesPrice)
                : 0;
            const discountPriceValue =
              data.discountPrice !== "" ? Number(data.discountPrice) : 0;
            const totalPriceData =
              data.discountPrice !== "" && data.discountPrice > 0
                ? parseFloat(discountedPrice - discountPriceValue)
                : discountedPrice;
            const taxPercentageName =
              data.taxPercentageValue !== ""
                ? data.taxPercentageValue
                : data.taxPercentageName == "None" ||
                  data.taxPercentageName == "Exempted"
                ? 0
                : data.taxPercentageName !== ""
                ? data.taxPercentageName
                : 0;
            const percentageValue = parseFloat(
              totalPriceData * taxPercentageName
            );

            const gstInclusion = Number(100) + Number(taxPercentageName);

            const totalSetAmountData =
              taxPercentageName !== undefined && data.isWithoutTax == true
                ? parseFloat(percentageValue / 100)
                : taxPercentageName !== undefined && data.isWithTax == true
                ? Number(percentageValue) / Number(gstInclusion).toFixed(2)
                : "";
            const salesPrice =
              data.isWithTax == true
                ? parseFloat(
                    data.quantityCount * data.salesPriceValue -
                      totalSetAmountData
                  )
                : data.isWithoutTax == true
                ? data.salesPrice
                : data.salesPrice;
            const totalPrice =
              totalSetAmountData !== undefined && data.isWithoutTax == true
                ? parseFloat(totalPriceData)
                : data.isWithTax == true && totalSetAmountData !== undefined
                ? Number(salesPrice) + Number(totalSetAmountData)
                : totalPriceData;
            return {
              index: index + 1,
              itemName: data.itemName,
              itemNameValue: data.itemName,
              itemChecked: data.quantityCount < 1 ? false : true,
              itemDescription: data.itemDescription,
              _id: data._id,
              itemCode: data.itemCode ? data.itemCode : "--",
              salesPrice: data.salesPrice ? salesPrice : "",
              purchasePrice: data.purchasePrice ? data.purchasePrice : "",
              stockQTY: data.noofStock ? data.noofStock : "--",
              batchDetails: data.batchDetails,
              isWithTax: data.isWithTax ? data.isWithTax : "",
              isWithoutTax: data.isWithoutTax ? data.isWithoutTax : "",
              createdAt: data.createdAt,
              createdBy: data.createdBy,
              customFields: data.customFields,
              itemId: data._id,
              categoryId: data.categoryId,
              categoryName: data.categoryName,
              categoryNameValue: data.categoryName,
              taxPercentageId:
                data.taxPercentageId !== null
                  ? data.taxPercentageId
                  : "66f68f17cf8942d1531c55f4",
              taxPercentageName:
                data.taxPercentageName !== null ? data.taxPercentageName : "0%",

              taxPercentageValue: data.taxPercentageValue,
              serialMeasuringId: data.serialMeasuringId,
              serialMeasuringName: data.serialMeasuringName,
              image: data.image,
              itemCodeValue: data.itemCode,

              ramId: data.ramId,
              ramName: data.ramName,
              salesPriceValue:
                data.salesPrice && parseFloat(data.salesPrice).toFixed(2),
              purchasePriceValue:
                data.purchasePrice && parseFloat(data.purchasePrice).toFixed(2),
              discountPrice: !isUndefined(data.discountPrice)
                ? data.discountPrice
                : 0,
              discountPercentage: !isUndefined(data.discountPercentage)
                ? data.discountPercentage
                : 0,
              taxPercentage: data.taxPercentage,
              taxValue: totalSetAmountData,
              totalAmount: totalPrice && parseFloat(totalPrice).toFixed(2),
              quantityCount: data.quantityCount
                ? data.serialDetails.filter((s) => s.isChecked).length
                : 1,
              quantityCountValue: data.quantityCount
                ? data.serialDetails.filter((s) => s.isChecked).length
                : 1,
              categoryIdValue: data.categoryId,
              hsnCode: data.hsnCode,
              descriptionValue: data.description,
              isProduct: data.isProduct,
              isService: data.isService,
              measuringId: data.measuringId,
              description: data.description,
              serialDetails:
                data.serialDetails.length > 0 &&
                data.serialDetails.filter((serial) => serial.isChecked == true),
              updatedAt: data.updatedAt,
              status: data.status,
            };
          })
        : [];
    const filteredItemSelectedRows =
      itemSelectedRows.length > 0 && itemSelectedRows[0].itemId !== ""
        ? itemSelectedRows.concat(itemSelectedArrays)
        : itemSelectedArrays;
    const filteredData = Object.values(
      filteredItemSelectedRows.reduce((acc, item) => {
        if (
          !acc[item._id] ||
          acc[item._id].quantityCount < item.quantityCount
        ) {
          acc[item._id] = item;
        }
        return acc;
      }, {})
    );
    setItemSelectedRows(filteredData);
    // setItemSelectedRows(itemSelectedValue)

    return updatedItems;
    // });
  };

  //item Selected on change
  const itemSelectedChange = (e, name, index) => {
    var itemList = itemSelectedRows;
    if (name == "itemDescription") {
      e = e.target.value;
      itemList[index][name] = e;
      setItemSelectedRows(itemList);
      setRenderPage(!renderPage);
    }
    if (name == "salesPrice") {
      e = e.target.value;
      const totalAmountData =
        !isUndefined(itemList[index].quantityCount) && e
          ? itemList[index].quantityCount * e
          : isUndefined(itemList[index].quantityCount) && e
          ? e
          : // : isEmpty(e) && itemList[index].quantityCount
            // ? itemList[index].quantityCount
            0;

      const discountPrice =
        totalAmountData !== "" && itemList[index].discountPercentage !== 0
          ? parseFloat(
              (itemList[index].discountPercentage * totalAmountData) / 100
            )
          : itemList[index].discountPrice
          ? parseFloat(itemList[index].discountPrice)
          : 0;
      const discountPercentage = itemList[index].discountPercentage
        ? parseFloat(itemList[index].discountPercentage)
        : 0;

      const totalAmountPrice =
        itemList[index].discountPrice &&
        parseFloat(itemList[index].discountPrice) > 0
          ? parseFloat(totalAmountData - discountPrice)
          : parseFloat(totalAmountData);
      const totalTaxSetAmount = itemList[index].taxPercentageValue
        ? parseFloat(itemList[index].taxPercentageValue * totalAmountPrice)
        : parseFloat(itemList[index].taxPercentageName * totalAmountPrice);
      const gstInclusion =
        Number(100) + Number(itemList[index].taxPercentageValue);
      const totalSetAmountData =
        itemList[index].isWithTax == true
          ? parseFloat(totalTaxSetAmount / gstInclusion)
          : parseFloat(totalTaxSetAmount / 100);
      const taxPercentageIdValue = itemList[index].taxPercentageId;
      const taxPercentageNameValue = itemList[index].taxPercentageName;

      const totalAmountDetails =
        itemList[index].isWithTax == true && totalSetAmountData
          ? parseFloat(totalAmountData + totalSetAmountData)
          : itemList[index].isWithoutTax == true && totalSetAmountData
          ? parseFloat(totalSetAmountData + totalAmountData)
          : totalAmountPrice;
      const withTax = itemList[index].isWithTax;
      const withoutTax =
        itemList[index].isWithTax == true
          ? false
          : itemList[index].isWithoutTax;

      itemList[index][name] = e && parseFloat(e);
      // itemList[index][name] = e && parseFloat(e).toFixed(2);
      itemList[index]["discountPercentage"] = discountPercentage;
      itemList[index]["salesPriceValue"] = e;
      itemList[index]["isWithTax"] = withTax;
      itemList[index]["isWithoutTax"] = withoutTax;
      itemList[index]["discountPrice"] = discountPrice;
      itemList[index]["taxPercentageId"] = taxPercentageIdValue;
      itemList[index]["taxPercentageNameValue"] = taxPercentageNameValue;
      itemList[index]["totalAmount"] =
        parseFloat(totalAmountDetails).toFixed(2);
      itemList[index]["taxValue"] = totalSetAmountData;
      setItemSelectedRows(itemList);
      setRenderPage(!renderPage);
    }
    if (name == "taxPercentageId") {
      // const gstPercentageId =
      //   e &&
      //   recordsMetaData &&
      //   recordsMetaData.gstPercentageOptions.find((data) => data.value === e);

      // const gstPercentage =
      //   gstPercentageId.label == "None" || gstPercentageId.label == "Exempted"
      //     ? 0
      //     : gstPercentageId.label.replace(/^%|%$/g, "");

         let gstPercentage = 0;
      const gstPercentageId =
        e &&
        recordsMetaData &&
        recordsMetaData.gstPercentageOptions.find((data) => data.value === e);

      if (gstPercentageId?.label) {
        gstPercentage = ["None", "Exempted"].includes(gstPercentageId.label)
          ? 0
          : gstPercentageId.label.replace(/^%|%$/g, "");
      }

      const totalAmount =
        !isUndefined(itemList[index].quantityCount) &&
        itemList[index].salesPriceValue &&
        itemList[index].isWithTax == true
          ? parseFloat(
              itemList[index].quantityCount * itemList[index].salesPriceValue
            )
          : isUndefined(itemList[index].quantityCount) &&
            itemList[index].salesPriceValue &&
            itemList[index].isWithTax == true
          ? itemList[index].salesPriceValue
          : // : isEmpty(itemList[index].salesPriceValue) &&
          //   itemList[index].quantityCount &&
          //   itemList[index].isWithTax == true
          // ? itemList[index].quantityCount
          !isUndefined(itemList[index].quantityCount) &&
            itemList[index].salesPrice
          ? parseFloat(
              itemList[index].quantityCount * itemList[index].salesPrice
            )
          : isUndefined(itemList[index].quantityCount) &&
            itemList[index].salesPrice
          ? itemList[index].salesPrice
          : // : isEmpty(itemList[index].salesPrice) &&
            //   itemList[index].quantityCount
            // ? itemList[index].quantityCount
            0;

      const totalSetAmountTotal = itemList[index].discountPrice
        ? parseFloat(totalAmount - itemList[index].discountPrice)
        : totalAmount;

      console.log(totalSetAmountTotal, "totalSetAmountTotal");
      const gstInclusion = Number(100) + Number(gstPercentage);
      console.log(gstInclusion, "gstInclusion");
      const totalSetAmountData =
        itemList[index].isWithTax == true
          ? Number(totalSetAmountTotal * gstPercentage) / Number(gstInclusion)
          : parseFloat((totalSetAmountTotal * gstPercentage) / 100);
      console.log(totalSetAmountData, "totalSetAmountData");
      const salesPrice =
        itemList[index].isWithTax == true &&
        (itemList[index].quantityCount !== undefined ||
          itemList[index].quantityCount !== "")
          ? parseFloat(totalSetAmountTotal - totalSetAmountData)
          : // : itemList[index].isWithTax == true
            // ? parseFloat(itemList[index].salesPriceValue - totalSetAmountData)
            itemList[index].salesPrice;
      const totalSetAmount =
        itemList[index].isWithTax == true
          ? parseFloat(totalAmount)
          : parseFloat(totalSetAmountData + totalAmount);
      const withTax = itemList[index].isWithTax;
      const withoutTax =
        itemList[index].isWithTax == true
          ? false
          : itemList[index].isWithoutTax;

      const salesPriceValue = itemList[index].salesPriceValue;
      itemList[index]["isWithTax"] = withTax;
      itemList[index]["isWithoutTax"] = withoutTax;
      itemList[index]["salesPrice"] =
        salesPrice && parseFloat(salesPrice).toFixed(2);
      itemList[index]["salesPriceValue"] = salesPriceValue;
      itemList[index]["taxPercentageId"] = e;
      itemList[index]["taxPercentageName"] = gstPercentage;
      itemList[index]["taxPercentageValue"] = gstPercentage;
      itemList[index]["taxValue"] = totalSetAmountData;
      itemList[index]["totalAmount"] = parseFloat(totalSetAmount).toFixed(2);
      setItemSelectedRows(itemList);
      setRenderPage(!renderPage);
    }
    if (name == "purchasePrice") {
      e = e.target.value;
      const totalAmountData =
        !isUndefined(itemList[index].quantityCount) && e
          ? itemList[index].quantityCount * e
          : isUndefined(itemList[index].quantityCount) && e
          ? e
          : // : isEmpty(e) && itemList[index].quantityCount
            // ? itemList[index].quantityCount
            0;

      const discountPrice = itemList[index].discountPrice
        ? parseFloat(itemList[index].discountPrice)
        : 0;
      const discountPercentage = itemList[index].discountPercentage
        ? parseFloat(itemList[index].discountPercentage)
        : 0;
      const totalAmountPrice =
        itemList[index].discountPrice &&
        parseFloat(itemList[index].discountPrice) > 0
          ? parseFloat(totalAmountData - discountPrice)
          : parseFloat(totalAmountData);
      const totalSetAmountData = itemList[index].taxPercentageValue
        ? parseFloat(
            (itemList[index].taxPercentageValue * totalAmountData) / 100
          )
        : parseFloat(
            (itemList[index].taxPercentageName * totalAmountData) / 100
          );
      const taxPercentageIdValue = itemList[index].taxPercentageId;
      const taxPercentageNameValue = itemList[index].taxPercentageName;

      const totalAmountDetails = totalSetAmountData
        ? totalAmountPrice + totalSetAmountData
        : totalAmountPrice;

      itemList[index][name] = e && parseFloat(e).toFixed(2);
      itemList[index]["discountPercentage"] = discountPercentage;
      itemList[index]["discountPrice"] = discountPrice;
      itemList[index]["taxPercentageId"] = taxPercentageIdValue;
      itemList[index]["taxPercentageNameValue"] = taxPercentageNameValue;
      itemList[index]["totalAmount"] =
        parseFloat(totalAmountDetails).toFixed(2);
      itemList[index]["taxValue"] = totalSetAmountData;
      setItemSelectedRows(itemList);
      setRenderPage(!renderPage);
    }
    if (name == "quantityCount") {
      e = e.target.value;
      const totalAmountData =
        !isUndefined(e) &&
        itemList[index].salesPriceValue &&
        itemList[index].isWithTax == true
          ? parseFloat(e * itemList[index].salesPriceValue)
          : isUndefined(e) &&
            itemList[index].salesPriceValue &&
            itemList[index].isWithTax == true
          ? itemList[index].salesPriceValue
          : // : isEmpty(itemList[index].salesPriceValueValue) &&
          //   e &&
          //   itemList[index].isWithTax == true
          // ? e
          !isUndefined(e) && itemList[index].salesPrice
          ? e * itemList[index].salesPrice
          : isUndefined(e) && itemList[index].salesPrice
          ? itemList[index].salesPrice
          : // : isEmpty(itemList[index].salesPriceValue) && e
            // ? e
            0;
      console.log(totalAmountData, "totalAmountData");
      const discountPrice =
        itemList[index].discountPrice !== ""
          ? parseFloat(itemList[index].discountPrice)
          : 0;
      const discountTaxedPrice = parseFloat(totalAmountData - discountPrice);
      const totalTaxSetAmount =
        discountPrice !== "" && itemList[index].taxPercentageName !== null
          ? parseFloat(itemList[index].taxPercentageName) * discountTaxedPrice
          : parseFloat(itemList[index].taxPercentageName) * totalAmountData;
      const gstInclusion =
        Number(100) + Number(itemList[index].taxPercentageValue);
      const totalSetAmountData =
        itemList[index].isWithTax == true
          ? Number(totalTaxSetAmount) / Number(gstInclusion)
          : parseFloat(totalTaxSetAmount / 100);
      const salesPrice =
        itemList[index].isWithTax == true && e !== ""
          ? parseFloat(itemList[index].salesPriceValue * e - totalSetAmountData)
          : itemList[index].isWithTax == true
          ? itemList[index].salesPrice
          : parseFloat(itemList[index].salesPrice);
      console.log(salesPrice, "salesPrice");
      const totalAmountDetails =
        itemList[index].isWithTax == true && totalSetAmountData
          ? parseFloat(discountTaxedPrice)
          : itemList[index].isWithoutTax == true && totalSetAmountData
          ? parseFloat(totalSetAmountData + discountTaxedPrice)
          : discountTaxedPrice;

      const withTax = itemList[index].isWithTax;
      const withoutTax =
        itemList[index].isWithTax == true
          ? false
          : itemList[index].isWithoutTax;

      // const salesPriceValue = itemList[index].salesPriceValue;
      itemList[index][name] = e;
      itemList[index]["salesPrice"] =
        salesPrice && parseFloat(salesPrice).toFixed(2);
      itemList[index]["isWithTax"] = withTax;
      itemList[index]["isWithoutTax"] = withoutTax;
      itemList[index]["totalAmount"] =
        totalAmountDetails && parseFloat(totalAmountDetails).toFixed(2);
      itemList[index]["taxValue"] = totalSetAmountData;
      setItemSelectedRows(itemList);
      setRenderPage(!renderPage);
    }
    if (name == "discountPercentage") {
      e = e.target.value;
      const totalAmountData =
        !isUndefined(itemList[index].quantityCount) &&
        itemList[index].salesPriceValue &&
        itemList[index].isWithTax == true
          ? parseFloat(
              itemList[index].quantityCount * itemList[index].salesPriceValue
            )
          : isUndefined(itemList[index].quantityCount) &&
            itemList[index].salesPriceValue &&
            itemList[index].isWithTax == true
          ? itemList[index].salesPriceValue
          : // : isEmpty(itemList[index].salesPriceValue) &&
          //   itemList[index].quantityCount &&
          //   itemList[index].isWithTax == true
          // ? itemList[index].quantityCount
          !isUndefined(itemList[index].quantityCount) &&
            itemList[index].salesPrice
          ? parseFloat(
              itemList[index].quantityCount * itemList[index].salesPrice
            )
          : isUndefined(itemList[index].quantityCount) &&
            itemList[index].salesPrice
          ? itemList[index].salesPrice
          : // : isEmpty(itemList[index].salesPrice) &&
            //   itemList[index].quantityCount
            // ? itemList[index].quantityCount
            0;

      // const totalAmountTax = parseFloat(
      //   totalAmountData + itemList[index].taxValue
      // );
      const discountPrice = (e * totalAmountData) / 100;
      // console.log(totalAmountTax, "totalAmountTax");

      const discountTaxedPrice = parseFloat(totalAmountData - discountPrice);
      const totalTaxSetAmount = itemList[index].taxPercentageValue
        ? parseFloat(itemList[index].taxPercentageValue * discountTaxedPrice)
        : parseFloat(itemList[index].taxPercentageName * discountTaxedPrice);

      const gstInclusion =
        Number(100) + Number(itemList[index].taxPercentageValue);
      const totalSetAmountData =
        itemList[index].isWithTax == true
          ? Number(totalTaxSetAmount) / Number(gstInclusion)
          : parseFloat(totalTaxSetAmount / 100);
      // const salesPrice =
      //   itemList[index].isWithTax == true &&
      //   (itemList[index].quantityCount !== undefined ||
      //     itemList[index].quantityCount !== "")
      //     ? parseFloat(
      //         itemList[index].salesPriceValue -
      //           totalSetAmountData / itemList[index].quantityCount
      //       )
      //     : itemList[index].isWithTax == true
      //     ? parseFloat(itemList[index].salesPriceValue - totalSetAmountData)
      //     : itemList[index].salesPrice;
      const totalAmount =
        itemList[index].isWithTax == true
          ? parseFloat(discountTaxedPrice)
          : parseFloat(totalSetAmountData + discountTaxedPrice);
      const withTax = itemList[index].isWithTax;
      const withoutTax =
        itemList[index].isWithTax == true
          ? false
          : itemList[index].isWithoutTax;
      const salesPriceValue = itemList[index].salesPriceValue;
      itemList[index][name] = e;
      itemList[index]["isWithTax"] = withTax;
      itemList[index]["isWithoutTax"] = withoutTax;
      // itemList[index]["salesPrice"] =
      //   salesPrice && parseFloat(salesPrice).toFixed(2);
      itemList[index]["salesPriceValue"] = salesPriceValue;
      itemList[index]["discountPrice"] = discountPrice;
      itemList[index]["totalAmount"] = parseFloat(totalAmount).toFixed(2);
      itemList[index]["taxValue"] =
        totalSetAmountData && parseFloat(totalSetAmountData);
      setItemSelectedRows(itemList);
      setRenderPage(!renderPage);
    }
    if (name == "discountPrice") {
      e = e.target.value;
      const totalAmountData =
        !isUndefined(itemList[index].quantityCount) &&
        itemList[index].salesPriceValue &&
        itemList[index].isWithTax == true
          ? parseFloat(
              itemList[index].quantityCount * itemList[index].salesPriceValue
            )
          : isUndefined(itemList[index].quantityCount) &&
            itemList[index].salesPriceValue &&
            itemList[index].isWithTax == true
          ? itemList[index].salesPriceValue
          : !isUndefined(itemList[index].quantityCount) &&
            itemList[index].salesPrice
          ? parseFloat(
              itemList[index].quantityCount * itemList[index].salesPrice
            )
          : isUndefined(itemList[index].quantityCount) &&
            itemList[index].salesPrice
          ? itemList[index].salesPrice
          : 0;

      // const discountPrice =
      //   e !== "" ? parseFloat(totalAmountData - e) : totalAmountData;

      const discountTaxedPrice = parseFloat(totalAmountData - e);
      const discountPercentage = (e * 100) / totalAmountData;
      const totalTaxSetAmount = itemList[index].taxPercentageValue
        ? parseFloat(itemList[index].taxPercentageValue * discountTaxedPrice)
        : parseFloat(itemList[index].taxPercentageName * discountTaxedPrice);

      const gstInclusion =
        Number(100) + Number(itemList[index].taxPercentageValue);
      const totalSetAmountData =
        itemList[index].isWithTax == true
          ? Number(totalTaxSetAmount) / Number(gstInclusion)
          : parseFloat(totalTaxSetAmount / 100);
      // const salesPrice =
      //   itemList[index].isWithTax == true &&
      //   (itemList[index].quantityCount !== undefined ||
      //     itemList[index].quantityCount !== "")
      //     ? parseFloat(
      //         itemList[index].salesPriceValue -
      //           totalSetAmountData / itemList[index].quantityCount
      //       )
      //     : itemList[index].isWithTax == true
      //     ? parseFloat(itemList[index].salesPriceValue - totalSetAmountData)
      //     : itemList[index].salesPrice;
      const totalAmount =
        itemList[index].isWithTax == true
          ? parseFloat(discountTaxedPrice)
          : parseFloat(totalSetAmountData + discountTaxedPrice);
      const withTax = itemList[index].isWithTax;
      const withoutTax =
        itemList[index].isWithTax == true
          ? false
          : itemList[index].isWithoutTax;
      const salesPriceValue = itemList[index].salesPriceValue;
      itemList[index][name] = e;
      itemList[index]["isWithTax"] = withTax;
      itemList[index]["isWithoutTax"] = withoutTax;
      // itemList[index]["salesPrice"] =
      //   salesPrice && parseFloat(salesPrice).toFixed(2);
      itemList[index]["salesPriceValue"] = salesPriceValue;
      itemList[index]["discountPercentage"] =
        discountPercentage !== ""
          ? parseFloat(discountPercentage).toFixed(2)
          : discountPercentage;
      itemList[index]["totalAmount"] = parseFloat(totalAmount).toFixed(2);
      itemList[index]["taxValue"] = totalSetAmountData;
      setItemSelectedRows(itemList);
      setRenderPage(!renderPage);
    }
    if (name == "totalAmount") {
      e = e.target.value;
      itemList[index][name] = e && parseFloat(e).toFixed(2);
      // itemList[index][name] = e
      setItemSelectedRows(itemList);
      setRenderPage(!renderPage);
    }
  };

  //add items new row
  const addItemsNew = () => {
    setRenderPage(!renderPage);
    setItemSelectedRows([
      ...itemSelectedRows,
      {
        itemName: "",
        itemChecked: "",
        serialDetails: [],
        batchDetails: [],
        itemNameValue: "",
        itemDescription: "",
        itemUpdateId: "",
        barcode: "",
        barcodeName: "",
        barcodeList: "",
        grade: "",
        gradeName: "",
        qty: "",
        serialId: "",
        ramId: "",
        ramName: "",
        totalDiscountAmount: "",
        model: "",
        brand: "",
        brandName: "",
        imeiCode: "",
        salesPrice: "",
        purchasePrice: "",
        discountPrice: "",
        discountPercentage: "",
        totalAmount: "",
        stockQTY: "",
        stockAge: "",
        createdDate: "",
        _id: "",
        index: "",
        action: "",
        status: "",
      },
    ]);
  };

  //Calculate totals
  const calculateTotals = (rows) => {
    let salesPrice = 0;
    let purchasePrice = 0;
    let discountPrice = 0;
    let totalAmount = 0;
    let taxValue = 0;

    rows.forEach((row) => {
      salesPrice += parseFloat(row.salesPrice) || 0;
      purchasePrice += parseFloat(row.purchasePrice) || 0;
      discountPrice += parseFloat(row.discountPrice) || 0;
      totalAmount += parseFloat(row.totalAmount) || 0;
      taxValue +=
        row.taxValue ||
        // ? parseFloat(row.taxValue * row.quantityCount)
        // : parseFloat(row.taxValue)
        0;
    });

    return { salesPrice, purchasePrice, discountPrice, totalAmount, taxValue };
  };

  const [totals, setTotals] = React.useState({
    salesPrice: 0,
    purchasePrice: 0,
    discountPrice: 0,
    totalAmount: 0,
    taxValue: 0,
  });
  const taxData =
    itemSelectedRows &&
    itemSelectedRows.length > 0 &&
    itemSelectedRows[0].itemId &&
    itemSelectedRows.reduce((acc, item) => {
      const taxValue =
        updatedData !== undefined && item.taxPercentageValue
          ? item.taxPercentageValue
          : item && item.taxPercentageValue
          ? item.taxPercentageValue
          : item &&
            item.taxPercentageName &&
            item.taxPercentageName.includes("%")
          ? item.taxPercentageName.replace("%", "")
          : item.taxPercentageValue;
      // : item.taxPercentageName && item.taxPercentageName.replace("%", "");
      const taxValueArray = taxValue && taxValue;

      item.taxPercentageName = taxValueArray;

      if (!acc[item.taxPercentageName]) {
        acc[item.taxPercentageName] = { count: 0, totalSum: 0 };
      }
      acc[item.taxPercentageName].count += 1;
      acc[item.taxPercentageName].totalSum += item.taxValue;
      return acc;
    }, {});

  // Common taxes (appear more than once) with their total sum
  const commonTaxes =
    taxData !== undefined
      ? Object.keys(taxData)
          .filter((tax) => taxData[tax].count > 1)
          .map((tax) => {
            return {
              tax: Number(tax),
              totalSum: taxData[tax].totalSum,
            };
          })
      : [];

  // Unique taxes (appear only once)
  const uniqueTaxes =
    taxData !== undefined
      ? Object.keys(taxData)
          .filter((tax) => taxData[tax].count === 1)
          .map((tax) => {
            return {
              tax: Number(tax),
              totalSum: taxData[tax].totalSum,
            };
          })
      : [];
  useEffect(() => {
    // if(itemSelected === true) {

    const newTotals = calculateTotals(itemSelectedRows);
    setTotals(newTotals);
    if (removeLinkInvoices === true) {
      const discountedPercentage =
        newTotals.totalAmount !== undefined &&
        parseFloat(
          (newTotals.totalAmount * totalSectionData.discountPercent) / 100
        );
      setTotalSectionData({
        ...totalSectionData,
        discountAmount: parseFloat(discountedPercentage).toFixed(2),
        discountPercent:
          itemSelectedRows.length == 0 ? 0 : totalSectionData.discountPercent,
      });
      setPageRender(!pageRender);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemSelectedRows, renderPage]);

  //Category validations
  const [isCategoryButtonDisabled, setIsCategoryButtonDisabled] =
    useState(false);
  const [categoryValidations, setCategoryValidations] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [categoryAdditionalFields, setCategoryAdditionalFields] = useState("");
  const [description, setDescription] = useState("");
  const [shortCode, setShortCode] = useState("");
  const createCategory = () => {
    if (!isEmpty(categoryName)) {
      setIsCategoryButtonDisabled(true);
      setTimeout(() => {
        setIsCategoryButtonDisabled(false);
      }, 6000);
      const categoryList = {
        categoryName: categoryName,
        organizationId: organizationId,
        shortCode: shortCode,
        description: description,
        createdBy: !isEmpty(userNameDetails) ? userNameDetails.user._id : "",
      };

      dispatch(createCategoryList(categoryList));
      setTimeout(() => {
        dispatch(loadCategory(salesReturnList));
        setItemCategoryModal(false);
        toast.success("Category Created Successfully");
      }, 1000);
    } else {
      setCategoryValidations(true);
      // simpleValidator.current.showMessages();
      // forceUpdate(1);
    }
  };

  //settings States data
  const [pageRouting, setPageRouting] = useState(false);
  const [invoiceShow, setInvoiceShow] = useState(false);
  const [prefixValidations, setPrefixValidations] = useState(false);
  const [settingsFieldModal, setSettingsFieldModal] = useState(false);

  const [prefixSettings, setPrefixSettings] = useState({
    prefix: "",
    seqNo: "",
  });

  const handleChange = (e) => {
    setPrefixSettings({
      ...prefixSettings,
      [e.target.name]: e.target.value,
    });
  };

  const handleCancel = () => {
    setSettingsFieldModal(false);
  };

  //Image upload
  // const getBase64 = (file) =>
  //   new Promise((resolve, reject) => {
  //     const reader = new FileReader();
  //     reader.readAsDataURL(file);
  //     reader.onload = () => resolve(reader.result);
  //   });

  // const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState("");
  const [fileList, setFileList] = useState([]);

  // const handlePreview = async (file) => {
  //   if (!file.url && !file.preview) {
  //     file.preview = await getBase64(file.originFileObj);
  //   }
  //   setPreviewImage(file.url || file.preview);
  //   setPreviewOpen(true);
  // };
  const handleImageChange = ({ fileList: newFileList }) => {
    var fileArrayDetails =
      newFileList && newFileList.length > 0 ? newFileList[0].originFileObj : "";
    // var teamUploadValue = fileList;
    var formData = new FormData();
    formData.append("file", fileArrayDetails);
    setTimeout(() => {
      api
        .post(`/img/upload`, formData)
        .then(async (res) => {
          if (res && res.data) {
            setPreviewImage([res.data.file]);
            await setFileList([res.data.file]);
          }
        })
        .catch((error) => {
          toast.error(
            `${
              !isEmpty(error) && error.response && error.response.data
                ? error.response.data.error
                : ""
            }`
          );
        });
    }, 1000);
  };

  //upload btn
  const uploadButton = (
    <button
      style={{
        border: 0,
        background: "none",
      }}
      type="button"
    >
      <PlusOutlined />
      <div
        style={{
          marginTop: 8,
          fontFamily: "Poppins",
          fontSize: "13px",
        }}
      >
        Add Signature
      </div>
    </button>
  );

  const roundOffFinalValues = totalSectionData.autoRoundOffValue
    ? parseFloat(totalSectionData.autoRoundOffValue)
    : "";
  const additionalChargesFinalValues = totalSectionData.additionalCharges
    ? parseFloat(totalSectionData.additionalCharges)
    : "";
  const dicountAmountValues = totalSectionData.discountAmount
    ? parseFloat(totalSectionData.discountAmount)
    : "";
  //Po net amount
  const discountFinalAmount =
    autoRoundOffMethod.value == "reduce" &&
    (additionalChargesFinalValues == "" ||
      totalSectionData.additionalCharges == null)
      ? parseFloat(totals.totalAmount - roundOffFinalValues)
      : autoRoundOffMethod.value == "reduce" &&
        (additionalChargesFinalValues !== "" ||
          additionalChargesFinalValues !== null)
      ? parseFloat(
          totals.totalAmount +
            additionalChargesFinalValues -
            roundOffFinalValues
        )
      : additionalChargesFinalValues == ""
      ? parseFloat(totals.totalAmount + roundOffFinalValues)
      : autoRoundOffMethod.value == "add" &&
        additionalChargesFinalValues !== "" &&
        roundOffFinalValues !== ""
      ? parseFloat(
          totals.totalAmount +
            additionalChargesFinalValues +
            roundOffFinalValues
        )
      : autoRoundOffMethod.value == "add" &&
        (additionalChargesFinalValues === "" ||
          additionalChargesFinalValues === null) &&
        (roundOffFinalValues === "" || roundOffFinalValues === null)
      ? parseFloat(totals.totalAmount)
      : autoRoundOffMethod.value == "add" &&
        (additionalChargesFinalValues !== "" ||
          additionalChargesFinalValues !== null) &&
        (roundOffFinalValues === "" || roundOffFinalValues === null)
      ? parseFloat(totals.totalAmount + additionalChargesFinalValues)
      : autoRoundOffMethod.value == "add" &&
        (additionalChargesFinalValues === "" ||
          additionalChargesFinalValues === null) &&
        (roundOffFinalValues !== "" || roundOffFinalValues !== null)
      ? parseFloat(totals.totalAmount + roundOffFinalValues)
      : parseFloat(
          totals.totalAmount +
            additionalChargesFinalValues +
            roundOffFinalValues
        );
  const roundOffFinalWithTotal =
    autoRoundOffMethod.value == "reduce"
      ? parseFloat(totals.totalAmount - roundOffFinalValues)
      : parseFloat(totals.totalAmount + roundOffFinalValues);
  const netAmount =
    itemSelectedRows &&
    itemSelectedRows.length > 0 &&
    (totalSectionData.additionalCharges == "" ||
      totalSectionData.additionalCharges == null) &&
    (totalSectionData.autoRoundOffValue == "" ||
      totalSectionData.autoRoundOffValue == null) &&
    (totalSectionData.discountAmount == "" ||
      totalSectionData.discountAmount == null)
      ? totals.totalAmount
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges == "" &&
        totalSectionData.autoRoundOffValue == "" &&
        totalSectionData.discountAmount != "" &&
        discount.value === "Display Before Tax"
      ? parseFloat(discountFinalAmount)
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges == "" &&
        totalSectionData.autoRoundOffValue == "" &&
        totalSectionData.discountAmount != "" &&
        discount.value !== "Display Before Tax"
      ? parseFloat(discountFinalAmount - totalSectionData.discountAmount)
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges !== "" &&
        totalSectionData.autoRoundOffValue !== "" &&
        totalSectionData.discountAmount !== "" &&
        discount.value === "Display Before Tax"
      ? parseFloat(discountFinalAmount)
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges !== "" &&
        totalSectionData.autoRoundOffValue !== "" &&
        totalSectionData.discountAmount !== "" &&
        discount.value !== "Display Before Tax"
      ? parseFloat(discountFinalAmount - totalSectionData.discountAmount)
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges == "" &&
        totalSectionData.autoRoundOffValue !== "" &&
        totalSectionData.discountAmount !== "" &&
        discount.value === "Display Before Tax"
      ? parseInt(roundOffFinalWithTotal)
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges == "" &&
        totalSectionData.autoRoundOffValue !== "" &&
        totalSectionData.discountAmount !== "" &&
        discount.value !== "Display Before Tax"
      ? parseInt(roundOffFinalWithTotal - totalSectionData.discountAmount)
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges !== "" &&
        totalSectionData.autoRoundOffValue !== "" &&
        totalSectionData.discountAmount == ""
      ? discountFinalAmount
      : itemSelectedRows.length > 0 &&
        isEmpty(totalSectionData.additionalCharges) &&
        totalSectionData.autoRoundOffValue !== "" &&
        isEmpty(totalSectionData.discountAmount)
      ? roundOffFinalWithTotal
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges &&
        isEmpty(totalSectionData.autoRoundOffValue) &&
        totalSectionData.discountAmount !== "" &&
        discount.value === "Display Before Tax"
      ? parseFloat(totals.totalAmount + additionalChargesFinalValues)
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges &&
        isEmpty(totalSectionData.autoRoundOffValue) &&
        totalSectionData.discountAmount !== "" &&
        discount.value !== "Display Before Tax"
      ? parseFloat(
          totals.totalAmount +
            additionalChargesFinalValues -
            dicountAmountValues
        )
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges &&
        isEmpty(totalSectionData.autoRoundOffValue) &&
        isEmpty(totalSectionData.discountAmount)
      ? parseFloat(totals.totalAmount + additionalChargesFinalValues)
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges &&
        !isEmpty(updatedData) &&
        isEmpty(totalSectionData.autoRoundOffValue) &&
        isEmpty(totalSectionData.discountAmount)
      ? parseInt(totals.totalAmount + totalSectionData.additionalCharges)
      : itemSelectedRows.length > 0 &&
        isEmpty(totalSectionData.additionalCharges) &&
        totalSectionData.autoRoundOffValue !== "" &&
        !isEmpty(totalSectionData.discountAmount) &&
        discount.value === "Display Before Tax"
      ? parseInt(roundOffFinalWithTotal)
      : itemSelectedRows.length > 0 &&
        isEmpty(totalSectionData.additionalCharges) &&
        totalSectionData.autoRoundOffValue !== "" &&
        !isEmpty(totalSectionData.discountAmount) &&
        discount.value !== "Display Before Tax"
      ? parseInt(roundOffFinalWithTotal - dicountAmountValues)
      : 0;
  const totalBalanceAmount =
    netAmount === 0 && (amountPaid !== null || amountPaid !== "")
      ? parseFloat(netAmount) - parseFloat(amountPaid)
      : netAmount && (amountPaid !== null || amountPaid !== "")
      ? parseFloat(netAmount - amountPaid)
      : 0;
  const fullyPaidValue =
    fullyPaid == "" ? false : fullyPaid == false ? false : false;
  const totalAmountRoundoff = Math.round(netAmount);

  //Po add api payloads
  const salesReturnListData = {
    partyId: partyModalData._id,
    organizationId: organizationId,
    salesreturninvoiceNo: poNo,
    orginvoiceNo: orgInvoiceNo ? orgInvoiceNo : 1,
    salesreturninvoiceDate: poDate,
    isIGST: stateId !== partyModalData.billingState ? true : "false",
    financialyearId: financialyearId,
    _id: selectedInvoices !== undefined ? selectedInvoices._id : "",
    items:
      itemSelectedRows.length > 0
        ? itemSelectedRows.map((data) => {
            if (data.serialDetails.length > 0) {
              return {
                // itemName: data.itemName,
                itemId: data.itemId,
                hsn: data.hsnCode ? data.hsnCode : "--",
                isIGST: stateId !== partyModalData.billingState ? true : false,
                // _id: data.itemUpdateId,
                qty: data.quantityCount,
                priceofitem: data.salesPrice && parseFloat(data.salesPrice),
                discount: data.discountPrice && parseFloat(data.discountPrice),
                tax: data.taxValue && parseFloat(data.taxValue).toFixed(2),
                discountPercentage:
                  data.discountPercentage &&
                  parseFloat(data.discountPercentage),
                description: data.itemDescription,
                taxPercentageId: data.taxPercentageId,
                taxPercentageName: data.taxPercentageName,
                amount: data.totalAmount && parseFloat(data.totalAmount),
                serialIds:
                  data.serialDetails.length > 0
                    ? data.serialDetails.map((serial) => serial._id)
                    : [],
              };
            } else if (
              (updatedData !== undefined &&
                data.batchDetails &&
                data.batchDetails.length > 0) ||
              (data.batchDetails && data.batchDetails.length > 0)
            ) {
              return {
                // itemName: data.itemName,
                itemId: data.itemId,
                hsn: data.hsnCode ? data.hsnCode : "--",
                isIGST: stateId !== partyModalData.billingState ? true : false,
                discountPercentage:
                  data.discountPercentage &&
                  parseFloat(data.discountPercentage),
                description: data.itemDescription,
                taxPercentageId: data.taxPercentageId,
                taxPercentageName: data.taxPercentageName,
                // _id: data.itemUpdateId,
                qty: data.quantityCount,
                priceofitem: data.salesPrice && parseFloat(data.salesPrice),
                discount: data.discountPrice && parseFloat(data.discountPrice),
                tax: data.taxValue && parseFloat(data.taxValue).toFixed(2),
                amount: data.totalAmount && parseFloat(data.totalAmount),
                batchId:
                  updatedData !== undefined &&
                  updatedData.items &&
                  updatedData.items.length > 0
                    ? data.batchDetails[0]._id
                    : data.batchDetails.length > 0
                    ? data.batchDetails[0]._id
                    : [],
              };
            } else {
              return {
                // itemName: data.itemName,
                itemId: data.itemId,
                hsn: data.hsnCode ? data.hsnCode : "--",
                isIGST: stateId !== partyModalData.billingState ? true : false,
                // _id: data.itemUpdateId,
                qty: data.quantityCount,
                priceofitem: data.salesPrice && parseFloat(data.salesPrice),
                discount: data.discountPrice && parseFloat(data.discountPrice),
                tax: data.taxValue && parseFloat(data.taxValue).toFixed(2),
                discountPercentage:
                  data.discountPercentage &&
                  parseFloat(data.discountPercentage),
                description: data.itemDescription,
                taxPercentageId: data.taxPercentageId,
                taxPercentageName: data.taxPercentageName,
                amount: data.totalAmount && parseFloat(data.totalAmount),
              };
            }
          })
        : [],
    subtotaltax: totals.taxValue ? totals.taxValue : 0,
    subtotalamount: totals.totalAmount ? totals.totalAmount : 0,
    subtotaldiscount: totals.discountPrice ? totals.discountPrice : 0,
    charges: totalSectionData.chargesData
      ? [
          {
            chargeName: totalSectionData.chargesData
              ? totalSectionData.chargesData
              : "",
            chargeAmount: totalSectionData.additionalCharges,
          },
        ]
      : [],
    discountPercentage: totalSectionData.discountPercent
      ? totalSectionData.discountPercent
      : 0,
    discountAmount: totalSectionData.discountAmount
      ? totalSectionData.discountAmount
      : 0,
    totalAmount: netAmount,
    authorizedsignatur: fileList ? fileList[0] : "",
    notes: notes,
    termsandconditions: termsConditions,
    amountreceived:
      fullyPaid === true
        ? netAmount
        : amountPaid && fullyPaidValue === false
        ? parseFloat(amountPaid)
        : "null",
    amountreceivedmode: amountPaidList.value,
    accountId:
      amountPaidList.value !== "66c9bd5ab3fca462ca48a87e"
        ? accountDetails.value
        : "",
    balanceAmount:
      fullyPaid === true
        ? 0
        : totalBalanceAmount !== ""
        ? totalBalanceAmount
        : 0,
    markasfullypaid: fullyPaid === true ? true : "false",
    autoroundoff: autoRoundOff === true ? true : "false",
    isautoroundoffadd:
      autoRoundOff === false && autoRoundOffMethod.value == "add"
        ? true
        : "false",
    isautoroundoffreduce:
      autoRoundOff === false && autoRoundOffMethod.value == "reduce"
        ? true
        : "false",
    autoroundoffamount:
      autoRoundOff === false && totalSectionData.autoRoundOffValue !== ""
        ? parseFloat(totalSectionData.autoRoundOffValue)
        : autoRoundOff === true && totalSectionData.autoRoundOffValue !== 0
        ? parseFloat(totalSectionData.autoRoundOffValue)
        : "null",
    isType:
      prefix_settings_list && prefix_settings_list.isEnable == true
        ? "isSalesReturn"
        : "",
    isReturn: linkInvoices && linkInvoices.value !== undefined ? true : false,
    displayBeforeTax:
      discount && discount.value === "Display Before Tax" ? true : false,
    displayAfterTax:
      discount && discount.value === "Display After Tax" ? true : false,
    // initialAmount: parseInt(initialAmount),
    createdBy: userId,
    // _id: returnId,
  };

  //update objects
  const salesInvoiceUpdateListData = {
    riId: returnId,
    partyId: partyModalData._id,
    organizationId: organizationId,
    salesreturninvoiceNo: poNo,
    orginvoiceNo: orgInvoiceNo ? orgInvoiceNo : 1,
    salesreturninvoiceDate: poDate,
    isIGST: stateId !== partyModalData.billingState ? true : "false",
    financialyearId: financialyearId,
    isReturn: linkInvoices && linkInvoices.value !== undefined ? true : false,
    items:
      itemSelectedRows.length > 0
        ? itemSelectedRows.map((data) => {
            if (data.serialDetails.length > 0) {
              return {
                // itemName: data.itemName,
                itemId: data.itemId,
                hsn: data.hsnCode ? data.hsnCode : "--",
                isIGST: stateId !== partyModalData.billingState ? true : false,
                _id: data.itemUpdateId,
                qty: data.quantityCount,
                priceofitem: data.salesPrice && parseFloat(data.salesPrice),
                discount:
                  data.discountPrice !== ""
                    ? parseFloat(data.discountPrice)
                    : 0,
                tax:
                  data.taxValue !== ""
                    ? parseFloat(data.taxValue).toFixed(2)
                    : 0,
                discountPercentage:
                  data.discountPercentage &&
                  parseFloat(data.discountPercentage),
                description: data.itemDescription,
                taxPercentageId: data.taxPercentageId,
                taxPercentageName: data.taxPercentageName,
                amount: data.totalAmount && parseFloat(data.totalAmount),
                serialIds:
                  data.serialDetails.length > 0
                    ? data.serialDetails.map((serial) => serial._id)
                    : [],
              };
            } else if (
              updatedData !== undefined
                ? data.batchDetails.length > 0
                : data.batchDetails.length > 0
            ) {
              return {
                // itemName: data.itemName,
                itemId: data.itemId,
                hsn: data.hsnCode ? data.hsnCode : "--",
                isIGST: stateId !== partyModalData.billingState ? true : false,
                _id: data.itemUpdateId,
                qty: data.quantityCount,
                priceofitem: data.salesPrice && parseFloat(data.salesPrice),
                discount:
                  data.discountPrice !== ""
                    ? parseFloat(data.discountPrice)
                    : 0,
                tax:
                  data.taxValue !== ""
                    ? parseFloat(data.taxValue).toFixed(2)
                    : 0,
                discountPercentage:
                  data.discountPercentage &&
                  parseFloat(data.discountPercentage),
                description: data.itemDescription,
                taxPercentageId: data.taxPercentageId,
                taxPercentageName: data.taxPercentageName,
                amount: data.totalAmount && parseFloat(data.totalAmount),
                batchId:
                  data.batchDetails.length > 0
                    ? data.batchDetails[0]._id
                    : updatedData !== undefined &&
                      data.batchDetails &&
                      data.batchDetails
                    ? data.batchDetails
                    : [],
              };
            } else {
              return {
                // itemName: data.itemName,
                itemId: data.itemId,
                hsn: data.hsnCode ? data.hsnCode : "--",
                isIGST: stateId !== partyModalData.billingState ? true : false,
                _id: data.itemUpdateId,
                qty: data.quantityCount,
                priceofitem: data.salesPrice && parseFloat(data.salesPrice),
                discount:
                  data.discountPrice !== ""
                    ? parseFloat(data.discountPrice)
                    : 0,
                discountPercentage:
                  data.discountPercentage &&
                  parseFloat(data.discountPercentage),
                description: data.itemDescription,
                taxPercentageId: data.taxPercentageId,
                taxPercentageName: data.taxPercentageName,
                tax:
                  data.taxValue !== ""
                    ? parseFloat(data.taxValue).toFixed(2)
                    : 0,
                amount: data.totalAmount && parseFloat(data.totalAmount),
              };
            }
          })
        : [],
    subtotaltax: totals.taxValue ? totals.taxValue : 0,
    subtotalamount: totals.totalAmount ? totals.totalAmount : 0,
    subtotaldiscount: totals.discountPrice ? totals.discountPrice : 0,

    charges:
      totalSectionData.additionalCharges !== "" &&
      totalSectionData.chargesData === "" &&
      totalSectionData.chargeId !== ""
        ? [
            {
              chargeAmount: totalSectionData.additionalCharges,
              _id: totalSectionData.chargeId,
            },
          ]
        : totalSectionData.additionalCharges !== "" &&
          totalSectionData.chargesData !== "" &&
          totalSectionData.chargeId !== ""
        ? [
            {
              chargeAmount: totalSectionData.additionalCharges,
              chargeName: totalSectionData.chargesData,
              _id: totalSectionData.chargeId,
            },
          ]
        : totalSectionData.additionalCharges !== "" &&
          totalSectionData.chargeId == "" &&
          totalSectionData.chargesData == ""
        ? [
            {
              chargeAmount: totalSectionData.additionalCharges,
            },
          ]
        : "",
    discountPercentage: totalSectionData.discountPercent
      ? totalSectionData.discountPercent
      : 0,
    discountAmount: totalSectionData.discountAmount
      ? totalSectionData.discountAmount
      : 0,
    totalAmount: netAmount,
    authorizedsignatur: fileList ? fileList[0] : "",
    notes: notes,
    termsandconditions: termsConditions,
    amountreceived:
      fullyPaid === true
        ? netAmount
        : amountPaid && fullyPaidValue === false
        ? parseFloat(amountPaid)
        : "null",
    amountreceivedmode: amountPaidList.value,
    accountId:
      amountPaidList.value !== "66c9bd5ab3fca462ca48a87e"
        ? accountDetails.value
        : "",
    balanceAmount:
      fullyPaid === true
        ? 0
        : totalBalanceAmount !== ""
        ? totalBalanceAmount
        : 0,
    markasfullypaid: fullyPaid === true ? true : "false",
    autoroundoff: autoRoundOff === true ? true : "false",
    isautoroundoffadd:
      autoRoundOff === false && autoRoundOffMethod.value == "add"
        ? true
        : "false",
    isautoroundoffreduce:
      autoRoundOff === false && autoRoundOffMethod.value == "reduce"
        ? true
        : "false",
    isType:
      prefix_settings_list && prefix_settings_list.isEnable == true
        ? "isSalesReturn"
        : "",
    autoroundoffamount:
      autoRoundOff === false && totalSectionData.autoRoundOffValue !== ""
        ? parseFloat(totalSectionData.autoRoundOffValue)
        : autoRoundOff === true && totalSectionData.autoRoundOffValue !== 0
        ? parseFloat(totalSectionData.autoRoundOffValue)
        : "null",
    displayBeforeTax:
      discount && discount.value === "Display Before Tax" ? true : "false",
    displayAfterTax:
      discount && discount.value === "Display After Tax" ? true : "false",
    // initialAmount: parseInt(initialAmount),
    updatedBy: userId,
  };

  const salesReturnListArray = Object.keys(salesReturnListData).forEach(
    (k) =>
      (salesReturnListData[k] === undefined || salesReturnListData[k] === "") &&
      delete salesReturnListData[k]
  );
  const salesInvoiceUpdateList = Object.keys(
    salesInvoiceUpdateListData
  ).forEach(
    (k) =>
      (salesInvoiceUpdateListData[k] === undefined ||
        salesInvoiceUpdateListData[k] === "") &&
      delete salesInvoiceUpdateListData[k]
  );

  const salesPriceMandatory =
    itemSelectedRows && itemSelectedRows.length > 0
      ? itemSelectedRows.filter(
          (data) =>
            data.salesPrice == null ||
            data.salesPrice == "" ||
            data.salesPrice == "0.00" ||
            data.salesPrice == undefined
        )
      : [];
  const qtyMandatory =
    itemSelectedRows && itemSelectedRows.length > 0
      ? itemSelectedRows.filter(
          (data) => data.quantityCount == 0 || data.quantityCount == ""
        )
      : [];
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);
  //Create sales return
  const createSalesInvoiceApi = () => {
    if (
      simpleValidator.current.allValid() &&
      partyModalData.billingAddressValue &&
      salesPriceMandatory.length == 0 &&
      qtyMandatory.length == 0 &&
      itemSelectedRows.length > 0 &&
      itemSelectedRows[0].itemId
    ) {
      setIsButtonDisabled(true);
      setTimeout(() => {
        setIsButtonDisabled(false);
      }, 7000);
      salesReturnListData.isautoroundoffadd =
        autoRoundOff === false &&
        salesReturnListData.isautoroundoffadd !== "false"
          ? true
          : false;
      salesReturnListData.isautoroundoffadd =
        salesReturnListData.isIGST !== "false" ? true : false;
      salesReturnListData.isautoroundoffreduce =
        autoRoundOff === false &&
        salesReturnListData.isautoroundoffreduce !== "false"
          ? true
          : false;
      if (salesReturnListData.accountId === "") {
        delete salesReturnListData.accountId;
      }
      salesReturnListData.balanceAmount =
        salesReturnListData.balanceAmount === 0
          ? 0
          : salesReturnListData.balanceAmount;
      salesReturnListData.amountreceived =
        salesReturnListData.amountreceived !== "null"
          ? salesReturnListData.amountreceived
          : 0;
      salesReturnListData.autoroundoffamount =
        salesReturnListData.autoroundoffamount === "null"
          ? 0
          : salesReturnListData.autoroundoffamount;
      salesReturnListData.markasfullypaid =
        salesReturnListData.markasfullypaid !== "false" ? true : false;
      salesReturnListData.autoroundoff =
        salesReturnListData.autoroundoff !== "false" ? true : false;
      api
        .post("/org/createsalesreturn", salesReturnListData)
        .then((res) => {
          toast.success("Sales Return created successfully ");
          dispatch(loadSalesInvoice(salesReturnList));
          // history.push("/sales-return");
          setTimeout(() => {
            history.push("/sales-return");
          }, 1500);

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
          toast.error(
            errorMsg || "There is a an issue while adding the purchase"
          );
          console.log(salesReturnListArray, "salesReturnListArray");
          console.log(salesInvoiceUpdateList, "salesInvoiceUpdateList");
          return Promise.reject(error);
        });
    } else {
      simpleValidator.current.showMessages();
      forceUpdate(1);
      if (
        !isEmpty(partyModalData.billingAddressValue) &&
        salesPriceMandatory.length == 0 &&
        qtyMandatory.length == 0
      ) {
        console.log("no error");
      } else {
        setIsButtonDisabled(true);
        setTimeout(() => {
          setIsButtonDisabled(false);
        }, 2000);
        toast.error(
          `${
            isEmpty(partyModalData.billingAddressValue) &&
            salesPriceMandatory.length == 0 &&
            qtyMandatory.length == 0 &&
            itemSelectedRows.length > 0 &&
            itemSelectedRows[0].itemId !== ""
              ? "Billing to field is required"
              : !isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length == 0
              ? "Items need to selected for return the sales"
              : isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length == 0
              ? "Billing to, Items need to selected for return the sales"
              : !isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length > 0 &&
                itemSelectedRows[0].itemId !== "" &&
                salesPriceMandatory.length > 0 &&
                qtyMandatory.length > 0
              ? "Sales Price, Qty field is required"
              : !isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length > 0 &&
                salesPriceMandatory.length == 0 &&
                qtyMandatory.length > 0
              ? "Qty field is required"
              : !isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length > 0 &&
                salesPriceMandatory.length > 0 &&
                qtyMandatory.length == 0
              ? "Sales Price field is required"
              : isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length > 0 &&
                salesPriceMandatory.length == 0 &&
                qtyMandatory.length > 0
              ? "Billing to, Qty field is required"
              : isEmpty(partyModalData.billingAddressValue) &&
                salesPriceMandatory.length > 0 &&
                qtyMandatory.length > 0
              ? "Billing, Sales price, Qty field is required"
              : ""
          }`
        );
      }
    }
  };

  //update Sales Return orders
  const updateSalesInvoiceApi = () => {
    if (
      simpleValidator.current.allValid() &&
      partyModalData.billingAddressValue &&
      salesPriceMandatory.length == 0 &&
      qtyMandatory.length == 0 &&
      itemSelectedRows.length > 0 &&
      itemSelectedRows[0].itemId
    ) {
      setIsButtonDisabled(true);
      setTimeout(() => {
        setIsButtonDisabled(false);
      }, 7000);
      salesInvoiceUpdateListData.isautoroundoffadd =
        autoRoundOff === false &&
        salesInvoiceUpdateListData.isautoroundoffadd !== "false"
          ? true
          : false;
      salesInvoiceUpdateListData.isautoroundoffreduce =
        autoRoundOff === false &&
        salesInvoiceUpdateListData.isautoroundoffreduce !== "false"
          ? true
          : false;
      salesInvoiceUpdateListData.isautoroundoffadd =
        salesInvoiceUpdateListData.isIGST !== "false" ? true : false;
      if (salesInvoiceUpdateListData.accountId === "") {
        delete salesInvoiceUpdateListData.accountId;
      }
      salesInvoiceUpdateListData.balanceAmount =
        salesInvoiceUpdateListData.balanceAmount === 0
          ? 0
          : salesInvoiceUpdateListData.balanceAmount;
      salesInvoiceUpdateListData.amountreceived =
        salesInvoiceUpdateListData.amountreceived !== "null"
          ? salesInvoiceUpdateListData.amountreceived
          : 0;
      salesInvoiceUpdateListData.autoroundoffamount =
        salesInvoiceUpdateListData.autoroundoffamount === "null"
          ? 0
          : salesInvoiceUpdateListData.autoroundoffamount;
      salesInvoiceUpdateListData.displayAfterTax =
        salesInvoiceUpdateListData.displayAfterTax !== "false" ? true : false;
      salesInvoiceUpdateListData.displayBeforeTax =
        salesInvoiceUpdateListData.displayBeforeTax !== "false" ? true : false;
      salesInvoiceUpdateListData.markasfullypaid =
        salesInvoiceUpdateListData.markasfullypaid !== "false" ? true : false;
      salesInvoiceUpdateListData.autoroundoff =
        salesInvoiceUpdateListData.autoroundoff !== "false" ? true : false;
      api
        .put("/org/updatesalesreturn", salesInvoiceUpdateListData)
        .then((res) => {
          toast.success("Sales Return updated successfully");
          dispatch(loadSalesInvoice(salesReturnList));
          setTimeout(() => {
            history.push("/sales-return");
          }, 1500);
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
          toast.error(errorMsg);
          return Promise.reject(error);
        });
    } else {
      simpleValidator.current.showMessages();
      forceUpdate(1);
      if (
        !isEmpty(partyModalData.billingAddressValue) &&
        salesPriceMandatory.length == 0 &&
        qtyMandatory.length == 0
      ) {
        console.log("no error");
      } else {
        setIsButtonDisabled(true);
        setTimeout(() => {
          setIsButtonDisabled(false);
        }, 2000);
        toast.error(
          `${
            isEmpty(partyModalData.billingAddressValue) &&
            salesPriceMandatory.length == 0 &&
            qtyMandatory.length == 0 &&
            itemSelectedRows.length > 0 &&
            itemSelectedRows[0].itemId !== ""
              ? "Billing to field is required"
              : !isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length == 0
              ? "Items need to selected for return the sales"
              : isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length == 0
              ? "Billing to, Items need to selected for return the sales"
              : !isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length > 0 &&
                itemSelectedRows[0].itemId !== "" &&
                salesPriceMandatory.length > 0 &&
                qtyMandatory.length > 0
              ? "Sales Price, Qty field is required"
              : !isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length > 0 &&
                salesPriceMandatory.length == 0 &&
                qtyMandatory.length > 0
              ? "Qty field is required"
              : !isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length > 0 &&
                salesPriceMandatory.length > 0 &&
                qtyMandatory.length == 0
              ? "Sales Price field is required"
              : isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length > 0 &&
                salesPriceMandatory.length == 0 &&
                qtyMandatory.length > 0
              ? "Billing to, Qty field is required"
              : isEmpty(partyModalData.billingAddressValue) &&
                salesPriceMandatory.length > 0 &&
                qtyMandatory.length > 0
              ? "Billing, Sales price, Qty field is required"
              : ""
          }`
        );
      }
    }
  };

  useBeforeUnload({
    when: !isEmpty(totalSectionData),
    message: "Are you sure you want to leave?",
  });
  //updated data
  useEffect(() => {
    if (updatedData !== undefined) {
      setReturnId(updatedData._id);
      const partyAddressDetails =
        updatedData && updatedData.partyAddress.length > 0
          ? updatedData.partyAddress[0]
          : "";
      setPartyModalData({
        ...partyModalData,
        _id: updatedData ? updatedData.partyId : "",
        partyName: updatedData ? updatedData.partyName : "",
        partyId: updatedData ? updatedData.partyId : "",
        mobile: updatedData ? updatedData.partyMobileNo : "",
        totalAddress: partyAddressDetails
          ? partyAddressDetails.address1 + ", " + partyAddressDetails.city
          : "",
        billingAddress: partyAddressDetails ? partyAddressDetails.address1 : "",
        cityName: partyAddressDetails ? partyAddressDetails.city : "",
        state: partyAddressDetails ? partyAddressDetails.state : "",
        billingAddressValue: partyAddressDetails
          ? partyAddressDetails.address1
          : "",
        billingCityName: partyAddressDetails ? partyAddressDetails.city : "",
        billingState: partyAddressDetails ? partyAddressDetails.state : "",
        vendorId: updatedData ? updatedData.partyId : "",
      });
      setBillingStateData("Tamil Nadu");
      setBillingPincode(partyAddressDetails.pincode);
      const orgLastInvoiceNo =
        prefix_settings_list.lastprefixName +
        "" +
        prefix_settings_list.lastsequenceNo;
      const updatedPoNo =
        linkInvoices && selectedInvoices !== undefined
          ? orgLastInvoiceNo
          : updatedData
          ? updatedData.salesreturninvoiceNo
          : "";
      const updatedPoDate =
        linkInvoices && selectedInvoices !== undefined
          ? moment().format("YYYY-MM-DD")
          : updatedData
          ? moment(updatedData.salesreturninvoiceDate).format("YYYY-MM-DD")
          : "";
      if (updatedData && updatedData.isReturn === true) {
        setLinkInvoices({
          label: updatedData.salesreturninvoiceNo,
          value: updatedData.salesreturninvoiceNo,
        });
        setSelectedInvoices(undefined);
      }
      // const updatedValidDate =
      //   updatedData && updatedData.dueDate
      //     ? moment(updatedData.dueDate).format("YYYY-MM-DD")
      //     : "";
      const updatedOrgInvoiceNo =
        updatedData && updatedData.orginvoiceNo ? updatedData.orginvoiceNo : "";
      // const updatedPaymentTerms =
      //   updatedData && updatedData.paymentTerms ? updatedData.paymentTerms : "";
      setPoNo(updatedPoNo);
      setOrgInvoiceNo(updatedOrgInvoiceNo);
      setPoDate(updatedPoDate);
      // setValidDate(updatedValidDate);
      // setPaymentTerms(updatedPaymentTerms);
      if (pageMode == "Edit") {
        dispatch(loadSalesInvoiceRecordsMetaData());
      }
      const updatedItemValues =
        updatedData && updatedData.items.length > 0
          ? updatedData.items.map((data) => {
              const serialIds =
                data.serialIds && data.serialIds.length > 0
                  ? data.serialIds
                  : [];
              const serialNo =
                data.serialNo && data.serialNo.length > 0 ? data.serialNo : [];
              const mergedArray =
                serialIds.length > 0
                  ? serialIds.map((id, index) => {
                      return {
                        _id: id,
                        serialNo: serialNo[index],
                        isChecked: true,
                      };
                    })
                  : [];
              return {
                itemName: data.itemName,
                itemCode: data.hsn ? data.hsn : "",
                itemChecked: "",
                itemNameValue: "",
                quantityCount: data.qty,
                quantityCountValue: data.qty,
                hsnCode: data.hsn !== undefined ? data.hsn : "",
                // serialDetails: data.serialDetails && data.serialDetails,
                serialId: data.serialIds ? data.serialIds : "",
                salesPrice:
                  data && data.priceofitem
                    ? parseFloat(data.priceofitem).toFixed(2)
                    : "",
                batchDetails:
                  data.batchId !== undefined
                    ? [data.batchId].map((data) => {
                        return {
                          _id: data,
                        };
                      })
                    : [],
                // purchasePrice:
                //   data && data.purchasePrice
                //     ? parseFloat(data.purchasePrice).toFixed(2)
                //     : "",
                itemDescription: data.description,
                taxPercentageId: data.taxPercentageId,
                taxPercentageName: data.taxPercentageName,
                taxPercentageValue:
                  data.taxPercentageName !== undefined
                    ? data.taxPercentageName
                    : 0,
                taxPercentageNameValue:
                  data.taxPercentageName !== undefined
                    ? data.taxPercentageName
                    : 0,
                taxValue: data ? data.tax : 0,
                discountPrice: data ? data.discount : 0,
                discountPercentage: data.discountPercentage
                  ? parseFloat(data.discountPercentage)
                  : 0,
                _id: data.itemId ? data.itemId : "",
                itemId: data.itemId ? data.itemId : "",
                totalAmount:
                  data && data.amount ? parseFloat(data.amount).toFixed(2) : "",
                serialDetails: mergedArray,
                index: "",
                action: "",
              };
            })
          : [];
      setItemSelectedRows(updatedItemValues);
      // setBarcodeKey(true);
      if (updatedData.notes) {
        setNotesOpen(true);
      }
      setNotes(updatedData.notes);
      if (updatedData.termsandconditions) {
        setTermsOpen(true);
      }
      if (updatedData.autoamountroundoff) {
        setAdditionalChargesOpen(true);
      }

      setTermsConditions(updatedData.termsandconditions);
      const chargesValue =
        updatedData && updatedData.charges.length > 0
          ? updatedData.charges[0]
          : "";
      const chargeNameValue =
        updatedData && chargesValue ? chargesValue.chargeName : "";
      const chargeName = "No Tax Applicable";
      const amountReceived =
        updatedData.autoroundoff === true
          ? Math.round(updatedData.amountreceived)
          : updatedData.amountreceived !== 0
          ? parseFloat(updatedData.amountreceived).toFixed(2)
          : 0;
      setAmountPaid(amountReceived);
      setFullyPaid(updatedData.markasfullypaid);
      const accountUpdatedData =
        updatedData.accountDetails !== undefined &&
        updatedData.accountDetails !== null &&
        updatedData.accountDetails.length > 0
          ? updatedData.accountDetails[0]
          : "";

      const accountNumberValue =
        accountUpdatedData !== undefined && accountUpdatedData.accountNumber
          ? accountUpdatedData.accountNumber
          : "";
      const accountNameValue =
        accountUpdatedData !== undefined && accountUpdatedData.accountName
          ? accountUpdatedData.accountName
          : "";
      if (updatedData.accountDetails && updatedData.accountDetails.length > 0) {
        dispatch(
          loadPartyAccountList({
            organizationId: organizationId,
          })
        );
        setAccountDetails({
          label:
            accountNumberValue == "" && !isEmpty(accountNameValue) ? (
              <h1 className="text-[12px] text-[#4096ffba]">
                {accountNameValue}
              </h1>
            ) : !isEmpty(accountNumberValue) && !isEmpty(accountNameValue) ? (
              <>
                <h1 className="text-[12px]">{accountNameValue}</h1>
                <p className="text-[12px] text-[#4096ffba] mt-[-7px]">
                  {accountNumberValue}
                </p>
              </>
            ) : (
              ""
            ),
          value: accountUpdatedData._id,
        });
      }
      setAmountPaidList(
        updatedData.amountreceivedmode !== undefined
          ? {
              label:
                updatedData.amonutreceivedmodeName &&
                updatedData.amonutreceivedmodeName,
              value: updatedData.amountreceivedmode,
            }
          : ""
      );
      //total section data
      setTotalSectionData({
        ...totalSectionData,
        totalAmount: updatedData.netTotalAmount,
        autoRoundOffValue:
          updatedData.autoroundoffamount &&
          updatedData.autoroundoffamount !== undefined
            ? updatedData.autoroundoffamount
            : "",
        chargesData: chargeNameValue,
        siId: updatedData.siId,
        // netAmount: updatedData.NetAmount,
        discountAmount: updatedData.discountAmount,
        discountPercent: updatedData.discountPercentage,
        additionalCharges:
          chargesValue && !isUndefined(chargesValue.chargeAmount)
            ? chargesValue.chargeAmount
            : 0,

        chargeId:
          chargesValue && !isUndefined(chargesValue._id)
            ? chargesValue._id
            : "",
      });
      setAutoRoundOffMethod(
        updatedData.isautoroundoffadd == true
          ? { label: "+ Add", value: "add" }
          : updatedData.isautoroundoffreduce &&
            updatedData.isautoroundoffreduce == true
          ? { label: "- Reduce", value: "reduce" }
          : { label: "+ Add", value: "add" }
      );
      setAutoRoundOff(updatedData.autoroundoff);
      setAdditionalOptions(chargeName);
      if (updatedData.discountAmount !== "") {
        setDiscountOpen(true);
      }
      if (chargesValue.chargeAmount !== undefined) {
        setAdditionalChargesOpen(true);
      }
      // setBiller(updatedData.billerName);
      // setBillerId(updatedData.billerId);
      setFileList(
        updatedData.authorizedsignatur ? [updatedData.authorizedsignatur] : []
      );
      setUpdatePreviewImage(
        updatedData.authorizedsignatur ? updatedData.authorizedsignatur : ""
      );
      // setPreviewImage(updatedData.authorizedsignatur);
      setDiscount(
        updatedData.displayBeforeTax === true
          ? { label: "Display Before Tax", value: "Display Before Tax" }
          : { label: "Display After Tax", value: "Display After Tax" }
      );
    } else if (
      updatedData === undefined &&
      linkInvoices.length === 0 &&
      selectedInvoices === ""
    ) {
      setReturnId("");
      setPartyModalData({
        ...partyModalData,
        _id: "",
        partyName: "",
        partyId: "",
        mobile: "",
        totalAddress: "",
        billingAddress: "",
        cityName: "",
        state: "",
        billingAddressValue: "",
        billingCityName: "",
        billingState: "",
        vendorId: "",
      });
      setBillingStateData("");
      setBillingPincode("");
      setPoNo(poNo);
      setPoDate(poDateValue);
      setOrgInvoiceNo("");
      dispatch(loadSalesInvoiceRecordsMetaData());

      setItemSelectedRows([]);

      setNotesOpen(false);
      setNotes("");
      setTermsOpen(false);

      setAdditionalChargesOpen(false);

      setTermsConditions("");
      setAmountPaid(0);
      setFullyPaid(false);

      dispatch(
        loadPartyAccountList({
          organizationId: organizationId,
        })
      );
      setAccountDetails([]);
      setAmountPaidList([]);
      //total section data
      setTotalSectionData({
        ...totalSectionData,
        totalAmount: "",
        autoRoundOffValue: "",
        chargesData: "",
        siId: "",
        // netAmount: updatedData.NetAmount,
        discountAmount: 0,
        discountPercent: 0,
        additionalCharges: 0,

        chargeId: "",
      });
      setAdditionalOptions({
        value: "No Tax Applicable",
        label: "No Tax Applicable",
      });
      setDiscount({
        value: "Display After Tax",
        label: "Display After Tax",
      });
      setAmountPaidList({
        label: "Cash",
        value: "66c9bd5ab3fca462ca48a87e",
      });
      setAutoRoundOffMethod({ label: "+ Add", value: "add" });
      setAutoRoundOff(false);
      setDiscountOpen(false);
      setLinkInvoices([]);
      setAdditionalChargesOpen(false);
      setFileList([]);
      setUpdatePreviewImage("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [updatedData]);
  const [isPrefixButtonDisabled, setIsPrefixButtonDisabled] = useState(false);
  //Prefix settings list

  const createPrefixSettings = () => {
    if (prefixSettings.prefix && prefixSettings.seqNo) {
      setIsPrefixButtonDisabled(true);
      setTimeout(() => {
        setIsPrefixButtonDisabled(false);
      }, 6000);
      const prefixList = {
        organizationId: organizationId,
        prefix: prefixSettings.prefix,
        sequenceNo: prefixSettings.seqNo,
        isEnable: invoiceShow === true ? true : false,
        isType: "isSalesReturn",
        createdBy: userId,
      };
      api
        .post("/org/addnewsequenceno", prefixList)
        .then((res) => {
          dispatch(loadPrefixSettingsList(salesPrefixList));
          toast.success("Prefix updated successfully");
          const orgLastInvoiceNo =
            prefix_settings_list.lastprefixName +
            "" +
            prefix_settings_list.lastsequenceNo;
          setPoNo(
            !isEmpty(prefixSettings.seqNo)
              ? prefixSettings.prefix + "" + prefixSettings.seqNo
              : !isEmpty(updatedData) && updatedData !== undefined
              ? updatedData.returnsalesinvoiceNo
              : orgLastInvoiceNo
          );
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
    if (prefix_settings_list && prefix_settings_list.isEnable == true) {
      setPrefixSettings({
        ...prefixSettings,
        prefix: prefix_settings_list.lastprefixName,
        seqNo: prefix_settings_list.lastsequenceNo,
      });
      setInvoiceShow(true);
      const orgLastInvoiceNo =
        prefix_settings_list.lastprefixName +
        "" +
        prefix_settings_list.lastsequenceNo;
      setOrgInvoiceNo(orgLastInvoiceNo);
      setPoNo(
        updatedData !== undefined &&
          updatedData.salesreturninvoiceNo !== undefined
          ? updatedData.salesreturninvoiceNo
          : orgLastInvoiceNo
      );
    } else {
      setPrefixSettings({
        ...prefixSettings,
        prefix: "",
        seqNo: "",
      });
      setInvoiceShow(false);
      setOrgInvoiceNo("");
      setPoNo(
        updatedData !== undefined &&
          updatedData.salesreturninvoiceNo !== undefined
          ? updatedData.salesreturninvoiceNo
          : ""
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefix_settings_list]);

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

  return (
    <React.Fragment>
      <div>
        <MetaTags>
          <title>
            {" "}
            {!isEmpty(updatedData) && pageMode === "Edit"
              ? "Update Sales Return"
              : "Create Sales Return"}{" "}
            | Mbook
          </title>
        </MetaTags>
      </div>

      <Row className="border-solid rounded-sm bg-[#ffffff]">
        <Col span={24} className="border border-b-1 border-t-0 border-x-0">
          <div className="font-poppins flex justify-between pl-[20px] pr-[20px] mt-2 pb-2">
            <div className="flex">
              <ArrowLeftOutlined
                onClick={() => setPageRouting(true)}
                className="font-bold text-[18px]"
              />
              <h1
                style={{
                  fontFamily: "Poppins",
                }}
                className="text-[18px] ml-2 mt-1 font-semibold"
              >
                {!isEmpty(updatedData) && pageMode === "Edit"
                  ? "Update Sales Return"
                  : "Create Sales Return"}
              </h1>
            </div>
            <div className="flex">
              <Tooltip
                title="Introducing custom fields -> Now you can add custom party fields like Drug licence number, ID, etc.,"
                placement="bottom"
                rootClassName="text-[10px]"
              >
                <div
                  style={{
                    fontFamily: "Poppins",
                    fontSize: "13px",
                  }}
                  onClick={() => setSettingsFieldModal(true)}
                  className="border rounded-sm mr-3 pt-1.5 pb-1.5 pr-6 pl-6 cursor-pointer"
                >
                  <SettingOutlined /> Settings
                </div>
              </Tooltip>
              {/* <div
                style={{
                  fontFamily: "Poppins",
                  fontSize: "13px",
                }}
                className="border rounded-md hover:bg-[#efefef] ml-3 pl-8 pr-8 p-1 cursor-pointer"
              >
                Save & New
              </div> */}
              <div
                onClick={() => {
                  if (
                    !isEmpty(updatedData) &&
                    // updatedData.isReturn !== undefined &&
                    pageMode === "Edit"
                  ) {
                    updateSalesInvoiceApi();
                  } else {
                    createSalesInvoiceApi();
                  }
                }}
                style={{
                  fontFamily: "Poppins",
                  fontSize: "13px",
                  pointerEvents: isButtonDisabled ? "none" : "",
                  opacity: isButtonDisabled ? 2 : "",
                }}
                className="border bg-[#1a276dd4] hover:bg-[#7163c1] text-[#ffffff] rounded-sm ml-3 pl-8 pr-8 p-1.5 cursor-pointer"
              >
                <SaveFilled className="text-[14px] mr-1" />{" "}
                {!isEmpty(updatedData) && pageMode === "Edit"
                  ? "Update"
                  : "Save"}
              </div>
            </div>
          </div>
        </Col>
        <div
          className={
            (windowDimensions.height >= 700 &&
              windowDimensions.height <= 767) ||
            (windowDimensions.height > 767 && windowDimensions.height < 830)
              ? "sales-invoices-main-large-device w-[100%]"
              : windowDimensions.height > 830
              ? "sales-invoices-main-extra-large-device w-[100%]"
              : "sales-invoices-main w-[100%]"
          }
        >
          <Col
            span={24}
            className="rounded-sm border border-b-1 border-l-1 border-t-0 border-r-1"
          >
            {/* File form section */}
            <Row className="border border-x-0 border-y-0">
              <Col
                span={16}
                className="flex border border-r-1 border-l-0 border-b-0 border-t-0"
              >
                <Row className="w-[100%]">
                  <Col span={24}>
                    <div className="w-[100%] flex justify-between border p-1.5 border-l-0 border-t-0 border-r-0 border-b-1">
                      <h1 className="ml-3 flex purchase-label text-[14px] font-medium">
                        Bill To <p className="text-[red] ml-1">*</p>
                      </h1>
                    </div>
                    <Row className="p-6">
                      {partyModal === true ? (
                        <Col
                          span={
                            !isEmpty(partyModalData._id) &&
                            !isEmpty(partyModalData.partyName)
                              ? 20
                              : 16
                          }
                          className="purchase-party-card"
                        >
                          <Row className="flex flex-col mb-1">
                            <Col
                              span={24}
                              className="flex justify-end pt-2 pr-2"
                            >
                              <CloseCircleOutlined
                                onClick={() => setPartyModal(false)}
                              />
                            </Col>
                            <Col span={24} className="pr-3 pl-3 pt-2 pb-2">
                              <AutoComplete className="mt-2 border border-none rounded-sm mb-2 w-[100%] mr-2">
                                <Input.Search
                                  size="large"
                                  placeholder="Search party by name or phone number"
                                  value={search}
                                  onChange={(e) => handleSearch(e)}
                                  // enterButton
                                />
                              </AutoComplete>
                            </Col>
                            <Col span={24} className="">
                              <div>
                                <div className="purchase-label flex border p-2 border-b-1.5 border-x-0 border-t-0 justify-between">
                                  <h1 className="ml-2 text-[14px]">
                                    Customer Name
                                  </h1>
                                  <p className="mr-2 text-[14px]">Balance</p>
                                </div>
                                <div className="purchase-label bg-[#e9ecf1] flex border p-2 border-b-1.5 border-x-0 border-t-0 justify-between">
                                  <h1 className="ml-2 font-semibold text-[14px]">
                                    Cash Sale
                                  </h1>
                                  <p className="mr-2 font-semibold text-[14px]">
                                    0.0
                                  </p>
                                </div>
                                <div
                                  className={
                                    vendorRows.length > 3
                                      ? "purchase-party-scroll"
                                      : ""
                                  }
                                >
                                  {vendorRows.length > 0
                                    ? vendorRows.map((data, index) => {
                                        const billingAddressData =
                                          data &&
                                          data.billingAddress &&
                                          data.billingAddress.length > 0
                                            ? data.billingAddress[0].address1
                                            : "";
                                        const billingAddressState =
                                          data &&
                                          data.billingAddress &&
                                          data.billingAddress.length > 0
                                            ? data.billingAddress[0].state
                                            : "";
                                        const billingAddressStateName =
                                          data &&
                                          data.billingAddress &&
                                          data.billingAddress.length > 0
                                            ? data.billingAddress[0].stateName
                                            : "";
                                        const billingAddressPincode =
                                          data &&
                                          data.billingAddress &&
                                          data.billingAddress.length > 0
                                            ? data.billingAddress[0].pincode
                                            : "";
                                        const billingAddressCity =
                                          data &&
                                          data.billingAddress &&
                                          data.billingAddress.length > 0
                                            ? data.billingAddress[0].city
                                            : "";

                                        const totalBillingAddress =
                                          !isEmpty(billingAddressData) &&
                                          billingAddressCity !== undefined &&
                                          billingAddressStateName !==
                                            undefined &&
                                          billingAddressPincode
                                            ? billingAddressData +
                                              ", " +
                                              billingAddressCity +
                                              ", " +
                                              billingAddressStateName +
                                              ", " +
                                              billingAddressPincode
                                            : !isEmpty(billingAddressData) &&
                                              billingAddressCity &&
                                              billingAddressStateName ===
                                                undefined &&
                                              !isEmpty(billingAddressPincode)
                                            ? billingAddressData +
                                              ", " +
                                              billingAddressCity +
                                              " ," +
                                              billingAddressPincode
                                            : !isEmpty(billingAddressData) &&
                                              !isEmpty(billingAddressPincode)
                                            ? billingAddressData +
                                              ", " +
                                              billingAddressPincode
                                            : "";

                                        return (
                                          <div
                                            key={index}
                                            className="cursor-pointer"
                                            onClick={() => {
                                              setPartyModal(false);
                                              setPartyModalData({
                                                partyName: data.partyName
                                                  ? data.partyName
                                                  : "",
                                                mobile: data
                                                  ? data.mobileNo
                                                  : "",
                                                gstIn: data.gstIn
                                                  ? data.gstIn
                                                  : "",
                                                _id: data._id,
                                                billingCityName:
                                                  billingAddressCity,
                                                billingAddressValue:
                                                  billingAddressData,
                                                totalBillingAddress:
                                                  totalBillingAddress,
                                                billingState:
                                                  billingAddressState,
                                              });
                                              dispatch(
                                                loadSalesLinkInvoices({
                                                  organizationId:
                                                    organizationId,
                                                  partyId: data._id,
                                                })
                                              );
                                              setLinkInvoices([]);
                                              setBillingPincode(
                                                billingAddressPincode
                                              );
                                              setBillingStateData(
                                                billingAddressStateName
                                              );
                                            }}
                                          >
                                            {tableLoading ? (
                                              <Skeleton.Input
                                                style={{
                                                  margin: "6px 3px",
                                                  minWidth: "120%",
                                                  height: "60px",
                                                }}
                                                className="border border-b-1.5 border-x-0 border-t-0"
                                                // className="tabs-skeleton"
                                                active={true}
                                                size={"large"}
                                              ></Skeleton.Input>
                                            ) : (
                                              <div className="mb-2 purchase-label hover:bg-[#e9ecf1] flex border p-2 border-b-1.5 border-x-0 border-t-0 justify-between">
                                                <h1 className="ml-2 text-[14px]">
                                                  {data.partyName}
                                                </h1>
                                                <p className="mr-2 flex text-[14px]">
                                                  <p className="mr-2">
                                                    {data.openingbalanceType ===
                                                    "To Collect" ? (
                                                      <ArrowDownOutlined className="text-[green]" />
                                                    ) : (
                                                      ""
                                                    )}
                                                  </p>{" "}
                                                  {data.currentBalance &&
                                                    parseFloat(
                                                      data.currentBalance
                                                    ).toFixed(2)}
                                                </p>
                                              </div>
                                            )}
                                          </div>
                                        );
                                      })
                                    : ""}
                                </div>
                              </div>
                            </Col>
                            {/* <Col span={24} className="p-3">
                              <div
                                onClick={() => {
                                  setCreatePartyModal(true);
                                  // dispatch(loadSalesInvoiceRecordsMetaData());
                                }}
                                style={{
                                  fontFamily: "Poppins",
                                  fontSize: "13px",
                                }}
                                className="text-center text-[#488dff] cursor-pointer border border-dashed border-1 border-blue-400 pt-2 pb-2 pl-10 pr-10"
                              >
                                <PlusOutlined /> Create Customer
                              </div>
                            </Col> */}
                          </Row>
                        </Col>
                      ) : !isEmpty(partyModalData._id) &&
                        !isEmpty(partyModalData.partyName) ? (
                        <Row
                          className={"ml-[-6px] w-[100%] mt-[-12px] mb-[-12px]"}
                        >
                          <Col span={24} className="flex">
                            <div className="relative w-[70%] sm:w-[100%] xs:w-[100%] md:w-[80%] border border-1 rounded-md pl-4 pr-4 pt-2 pb-2">
                              <h1 className="capitalize purchase-label text-[14px] font-semibold">
                                {!isEmpty(partyModalData.partyName) &&
                                  partyModalData.partyName}
                              </h1>
                              <div
                                className="flex"
                                style={{
                                  fontFamily: "Poppins",
                                }}
                              >
                                <p className="text-[12px] text-[gray] mr-1 font-medium">
                                  Address:
                                </p>
                                <p className="text-[12px]">
                                  {partyModalData &&
                                  partyModalData.billingAddressValue &&
                                  !isEmpty(partyModalData.billingAddressValue)
                                    ? partyModalData.billingAddressValue
                                    : ""}
                                </p>
                              </div>
                              <div
                                className="flex"
                                style={{
                                  fontFamily: "Poppins",
                                }}
                              >
                                <p className="text-[12px] text-[gray] mr-1 font-medium">
                                  City:
                                </p>
                                <p className="text-[12px]">
                                  {partyModalData &&
                                  partyModalData.billingCityName &&
                                  !isEmpty(partyModalData.billingCityName)
                                    ? partyModalData.billingCityName
                                    : ""}
                                </p>
                              </div>
                              <div
                                className="flex"
                                style={{
                                  fontFamily: "Poppins",
                                }}
                              >
                                <p className="text-[12px] text-[gray] mr-1 font-medium">
                                  State:
                                </p>
                                <p className="text-[12px]">
                                  {partyModalData &&
                                  partyModalData.billingState &&
                                  !isEmpty(billingStateData)
                                    ? `${billingStateData} - ${billingPincode}`
                                    : ""}
                                </p>
                              </div>
                              <div
                                className="flex"
                                style={{
                                  fontFamily: "Poppins",
                                }}
                              >
                                <p className="text-[12px] text-[gray] mr-1 font-medium">
                                  Mobile:
                                </p>
                                <p className="text-[12px]">
                                  {partyModalData && partyModalData.mobile
                                    ? partyModalData.mobile
                                    : ""}
                                </p>
                                <div
                                  style={{
                                    position: "absolute",
                                    top: "-5px",
                                    right: "-8px",
                                  }}
                                  className={
                                    linkInvoices &&
                                    updatedData &&
                                    updatedData.isReturn === true
                                      ? "pointer-events-none opacity-1"
                                      : ""
                                  }
                                >
                                  <CloseCircleOutlined
                                    onClick={() => {
                                      if (
                                        linkInvoices &&
                                        selectedInvoices !== undefined &&
                                        pageMode !== "Edit"
                                      ) {
                                        setLinkedModal(true);
                                      } else {
                                        setPartyModal(true);
                                        setPartyMode("Add");
                                        dispatch(loadParties(salesReturnList));
                                      }
                                    }}
                                    className="cursor-pointer text-[16px] text-[red] "
                                  />
                                </div>
                              </div>
                            </div>
                          </Col>
                        </Row>
                      ) : (
                        <div className="w-[60%] mt-[-6px]">
                          <div
                            onClick={() => {
                              setPartyModal(true);
                              setPartyMode("Add");
                              dispatch(loadParties(salesReturnList));
                            }}
                            style={{
                              fontFamily: "Poppins",
                            }}
                            className="text-center text-[#488dff] cursor-pointer border border-dashed border-2 border-blue-400 pl-8 pr-8 pt-8 pb-8"
                          >
                            <PlusOutlined /> Add Party
                          </div>
                        </div>
                      )}
                    </Row>
                  </Col>
                </Row>
              </Col>
              <Col span={8} className={partyModal === true ? "pb-2" : ""}>
                <Row className="pl-3 pt-3">
                  <Col
                    md={12}
                    xl={12}
                    xxl={12}
                    sm={12}
                    lg={12}
                    xs={12}
                    className="pr-3"
                  >
                    <Typography className="input-label text-[11px]">
                      Sales Return No: <p className="text-[red] ml-1">*</p>
                    </Typography>
                    <Input
                      name="poNo"
                      value={poNo}
                      className="rounded-md border-none hover:bg-[#e9ecf1] focus:bg-[#e9ecf1] h-[27px] bg-[#e9ecf1]"
                      onChange={(e) => setPoNo(e.target.value)}
                      placeholder="Enter Invoice No"
                    />
                    <p className="text-[11px] text-[red]">
                      {simpleValidator.current.message(
                        "poNo",
                        poNo,
                        "required"
                      )}
                    </p>
                  </Col>
                  <Col
                    md={12}
                    xl={12}
                    xxl={12}
                    sm={12}
                    lg={12}
                    xs={12}
                    className="pr-3"
                  >
                    <Typography className="input-label text-[11px]">
                      Sales Return Date: <p className="text-[red] ml-1">*</p>
                    </Typography>
                    <DatePicker
                      selected={poDate}
                      className="rounded-md w-[95%] pl-2 border-none h-[27px] hover:bg-[#e9ecf1] focus:bg-[#e9ecf1]  bg-[#e9ecf1]"
                      onChange={handlePoDateChange}
                      icon={<BiCalendar size={18} className="text-[#9e9e9e]" />}
                      placeholderText="Select Date"
                    />
                    <p className="text-[11px] text-[red]">
                      {simpleValidator.current.message(
                        "poDate",
                        poDate,
                        "required"
                      )}
                    </p>
                  </Col>
                  <Col md={24} sm={24} lg={24} xs={24} className={"pr-3 mt-2"}>
                    <Typography className="input-label mb-2 text-[11px]">
                      Link to Sales Invoice:
                    </Typography>
                    <Select
                      open={open}
                      onDropdownVisibleChange={(visible) => setOpen(visible)}
                      placeholder="Search sales invoices"
                      className="w-[95%]"
                      disabled={
                        pageMode === "Edit"
                          ? true
                          : !isEmpty(partyModalData._id)
                          ? false
                          : true
                      }
                      rootClassName="font-label text-[13px]"
                      clearIcon={<CloseCircleOutlined />}
                      allowClear
                      onChange={(e, option) => {
                        setLinkInvoices({
                          label: option && option.label,
                          value: e,
                        });
                        setRemoveLinkInvoices(false);
                        console.log(e, "selected invoice change");
                        if (e) {
                          const linkdedInvoices =
                            link_sales_invoices &&
                            link_sales_invoices.length > 0 &&
                            link_sales_invoices.find(
                              (data) =>
                                (data.prefixName !== undefined
                                  ? data.salesinvoiceNo
                                  : data.salesinvoiceNo) === e
                            );
                          setSelectedInvoices(linkdedInvoices);
                          toast.success(
                            `Items from invoice #${e} have been added to the sales return`
                          );
                        }
                      }}
                      optionLabelProp="label"
                      filterOption={(input, option) =>
                        option?.label
                          ?.toLowerCase()
                          .includes(input.toLowerCase())
                      }
                      showSearch
                      onClear={() => {
                        setLinkInvoices([]);
                        setSelectedInvoices(undefined);
                      }}
                      value={linkInvoices ? linkInvoices.label : undefined}
                      // dropdownRender={() => (
                      //   <div>
                      //     <div style={{ maxHeight: 300, overflow: "auto" }}>
                      //       <table
                      //         style={{
                      //           width: "100%",
                      //           textAlign: "left",
                      //           borderSpacing: 0,
                      //         }}
                      //       >
                      //         <thead style={{ backgroundColor: "#fafafa" }}>
                      //           <tr>
                      //             <th
                      //               style={{
                      //                 padding: "8px",
                      //                 fontSize: "12px",
                      //                 fontFamily: "Poppins",
                      //               }}
                      //             >
                      //               Date
                      //             </th>
                      //             <th
                      //               style={{
                      //                 padding: "8px",
                      //                 fontFamily: "Poppins",
                      //                 fontSize: "12px",
                      //               }}
                      //             >
                      //               Invoice No.
                      //             </th>
                      //             <th
                      //               style={{
                      //                 padding: "8px",
                      //                 fontFamily: "Poppins",
                      //                 fontSize: "12px",
                      //               }}
                      //             >
                      //               Amount
                      //             </th>
                      //           </tr>
                      //         </thead>
                      //         <tbody>
                      //           {invoiceData.map((item, index) => (
                      //             <tr
                      //               key={index}
                      //               onClick={() => handleSelect(item)}
                      //               style={{
                      //                 cursor: "pointer",
                      //               }}
                      //               className={
                      //                 linkInvoices?.number === item.number
                      //                   ? "bg:-[white] hover:bg-[#f0f0f0]"
                      //                   : "bg:-[white] hover:bg-[#f0f0f0]"
                      //               }
                      //             >
                      //               <td
                      //                 style={{
                      //                   padding: "8px",
                      //                   fontSize: "12px",
                      //                 }}
                      //               >
                      //                 {item.date}
                      //               </td>
                      //               <td
                      //                 style={{
                      //                   padding: "8px",
                      //                   fontSize: "12px",
                      //                 }}
                      //               >
                      //                 {item.number}
                      //               </td>
                      //               <td
                      //                 style={{
                      //                   padding: "8px",
                      //                   fontSize: "12px",
                      //                 }}
                      //               >
                      //                 <div className="flex">
                      //                   <p
                      //                     className="mr-1"
                      //                     style={{
                      //                       fontFamily: "sans-serif",
                      //                     }}
                      //                   >
                      //                     ₹
                      //                   </p>
                      //                   <p className="font-label text-[12px]">
                      //                     {item.amount}
                      //                   </p>
                      //                 </div>
                      //               </td>
                      //             </tr>
                      //           ))}
                      //         </tbody>
                      //       </table>
                      //     </div>
                      //   </div>
                      // )}
                    >
                      {/* Dummy option to satisfy Select API */}
                      <Option disabled key="head" value="__header" label="">
                        <div
                          style={{
                            display: "flex",
                            fontWeight: 600,
                            // padding: "4px 8px",
                            background: "#e1e1e1",
                            color: "black",
                          }}
                        >
                          <div
                            style={{
                              flex: 1,
                              padding: "8px",
                              fontSize: "12px",
                              fontFamily: "Poppins",
                            }}
                          >
                            Date
                          </div>
                          <div
                            style={{
                              flex: 2,
                              padding: "8px",
                              fontSize: "12px",
                              fontFamily: "Poppins",
                            }}
                          >
                            Invoice No.
                          </div>
                          <div
                            style={{
                              flex: 1,
                              padding: "8px",
                              fontSize: "12px",
                              fontFamily: "Poppins",
                            }}
                          >
                            Amount(₹)
                          </div>
                        </div>
                      </Option>

                      {/* Actual Options */}
                      {invoiceData.map((item) => (
                        <Option
                          key={item.number}
                          value={item.number}
                          label={`${item.number}`}
                        >
                          <div
                            style={{
                              display: "flex",
                              // padding: "4px 8px",
                              alignItems: "center",
                              cursor: "pointer",
                            }}
                          >
                            <div
                              style={{
                                flex: 1,
                                padding: "4px",
                                fontSize: "11px",
                                fontFamily: "Poppins",
                              }}
                            >
                              {item.date}
                            </div>
                            <div
                              style={{
                                flex: 2,
                                padding: "4px 6px",
                                fontSize: "12px",
                                fontFamily: "Poppins",
                              }}
                            >
                              {item.number}
                            </div>

                            <div style={{ flex: 1 }}>
                              <div className="flex">
                                <p
                                  className="mr-1"
                                  style={{
                                    fontFamily: "sans-serif",
                                  }}
                                >
                                  ₹
                                </p>
                                <p className="font-label text-[12px]">
                                  {item.amount}
                                </p>
                              </div>
                            </div>
                          </div>
                        </Option>
                      ))}
                    </Select>
                  </Col>
                </Row>
              </Col>
            </Row>

            {/* Item table section */}
            <Row
              className={
                // linkInvoices && linkInvoices.value !== undefined
                //   ? "pointer-events-none opacity-1 border border-x-0 border-y-0"
                //   :
                partyModal
                  ? "border border-x-0 border-y-0 mt-4"
                  : "border border-x-0 border-y-0"
              }
            >
              <Col span={24} className="p-2 add-create-item-table">
                <table className="table-purchase-serial table-responsive">
                  <thead>
                    <tr>
                      <th className="w-[3%] table-head uppercase text-[12px] font-medium">
                        No
                      </th>
                      <th className="w-[44%] table-head uppercase text-[12px] font-medium">
                        Items/ Services
                      </th>
                      <th className="w-[7%] table-head uppercase text-[12px] font-medium">
                        HSN/ SAC
                      </th>

                      <th className="w-[8%] table-head uppercase text-[12px] font-medium">
                        Qty
                      </th>

                      <th className="w-[10%] table-head uppercase text-[12px] font-medium">
                        Price/Item (₹)
                      </th>

                      <th className="w-[8%] table-head uppercase text-[12px] font-medium">
                        Discount
                      </th>
                      <th className="w-[9%] table-head uppercase text-[12px] font-medium">
                        Tax
                      </th>
                      <th className="w-[9%] table-head uppercase text-[12px] font-medium">
                        Amount (₹)
                      </th>
                      <th className="w-[3%] table-head uppercase text-[12px] font-medium">
                        <div
                          className="cursor-pointer"
                          onClick={() => addItemsNew()}
                        >
                          <PlusCircleFilled className="text-[25px] text-[#2196f3]" />
                        </div>
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {itemSelectedRows &&
                    itemSelectedRows.length > 0 &&
                    !isEmpty(itemSelectedRows[0].itemId) ? (
                      itemSelectedRows.map((data, index) => {
                        const taxFinalValue = data.quantityCount
                          ? parseFloat(data.taxValue).toFixed(2)
                          : parseFloat(data.taxValue).toFixed(2);
                        const serialNoSelected =
                          updatedData !== undefined &&
                          data.serialDetails &&
                          data.serialDetails.length > 0
                            ? data.serialDetails
                                // .filter((data) => data.isChecked === true)
                                .map((data) => data.serialNo)
                                .join(", ")
                            : data.serialDetails &&
                              data.serialDetails.length > 0
                            ? data.serialDetails
                                .filter((data) => data.isChecked === true)
                                .map((data) => data.serialNo)
                                .join(", ")
                            : "";
                        return (
                          <tr
                            key={index}
                            className="table-purchase-orders-row p-2"
                          >
                            <td className="table-data font-medium text-center">
                              {index + 1}
                            </td>
                            <td
                              style={{
                                fontFamily: "Poppins",
                              }}
                              className="table-data text-[14px] font-semibold text-start"
                            >
                              {data.itemName}
                              {data.serialDetails &&
                              data.serialDetails.length > 0 ? (
                                <p className="font-label text-[11px] flex flex-col font-medium">
                                  Serial No:{" "}
                                  <p className="text-[11px] font-medium">
                                    {serialNoSelected}
                                  </p>
                                </p>
                              ) : (
                                ""
                              )}
                              <Input.TextArea
                                name="itemDescription"
                                value={data.itemDescription}
                                disabled={
                                  linkInvoices &&
                                  linkInvoices.value !== undefined
                                }
                                className="p-2 mt-[3px] bg-[#e9ecf1] border-none focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                                placeholder="Enter Description (optional)"
                                onChange={(e) =>
                                  itemSelectedChange(
                                    e,
                                    "itemDescription",
                                    index
                                  )
                                }
                                style={{
                                  height: "50px",
                                }}
                              />
                            </td>
                            <td className="table-data font-medium text-start">
                              {data.hsnCode !== undefined ? data.hsnCode : ""}
                            </td>
                            <td className="table-data font-medium text-start">
                              <Input
                                name="quantityCount"
                                value={data.quantityCount}
                                className="p-2 h-[35px] purchase-orders-inputs text-end bg-[#e9ecf1] border-none focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                                placeholder="Enter Qty (optional)"
                                // onChange={(e) =>
                                //   itemSelectedChange(e, "quantityCount", index)
                                // }
                                 onChange={(e) => {
                                    const inputValue = e.target.value;
                                    const isValid = /^\d*$/.test(inputValue);

                                    if (isValid) {
                                      itemSelectedChange(
                                        e,
                                        "quantityCount",
                                        index
                                      );
                                    }
                                  }}
                                disabled={
                                  data.serialDetails.length > 0 ? true : false
                                }
                                style={{
                                  textAlign: "end",
                                }}
                                suffix={"PCS"}
                              />{" "}
                              {/* PCS */}
                            </td>

                            <td className="table-data font-medium text-center">
                              <Input
                                name="salesPrice"
                                value={data.salesPrice}
                                prefix={"₹"}
                                className="p-2 h-[35px] purchase-orders-inputs text-end bg-[#e9ecf1] border-none focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                                placeholder="Enter price"
                                onChange={(e) =>
                                  itemSelectedChange(e, "salesPrice", index)
                                }
                                disabled={
                                  linkInvoices &&
                                  linkInvoices.value !== undefined
                                }
                                style={{
                                  textAlign: "right",
                                }}
                              />
                            </td>
                            <td className="table-data font-medium">
                              <Input
                                name="discountPercentage"
                                suffix={"%"}
                                value={data.discountPercentage}
                                className="p-2 mb-1 h-[30px] bg-[#e9ecf1] border-none focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                                placeholder="%"
                                onChange={(e) =>
                                  itemSelectedChange(
                                    e,
                                    "discountPercentage",
                                    index
                                  )
                                }
                                disabled={
                                  (totalSectionData.discountPercent &&
                                    totalSectionData.discountPercent !==
                                      "0.00" &&
                                    discount &&
                                    discount.value === "Display Before Tax") ||
                                  (linkInvoices &&
                                    linkInvoices.value !== undefined)
                                    ? true
                                    : false
                                }
                              />

                              <Input
                                name="discountPrice"
                                value={data.discountPrice}
                                className="p-2 h-[30px] purchase-orders-inputs bg-[#e9ecf1] border-none focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                                placeholder="price"
                                prefix={"₹"}
                                onChange={(e) =>
                                  itemSelectedChange(e, "discountPrice", index)
                                }
                                disabled={
                                  (totalSectionData.discountAmount &&
                                    totalSectionData.discountAmount !==
                                      "0.00" &&
                                    discount &&
                                    discount.value === "Display Before Tax") ||
                                  (linkInvoices &&
                                    linkInvoices.value !== undefined)
                                    ? true
                                    : false
                                }
                              />
                            </td>
                            <td className="table-data font-medium">
                              <Select
                                allowClear
                                name="taxPercentageId"
                                value={data.taxPercentageId}
                                options={
                                  recordsMetaData
                                    ? recordsMetaData.gstPercentageOptions
                                    : []
                                }
                                disabled={
                                  linkInvoices &&
                                  linkInvoices.value !== undefined
                                }
                                onChange={(e) =>
                                  itemSelectedChange(
                                    e,
                                    "taxPercentageId",
                                    index
                                  )
                                }
                                className="h-[40px] w-[90%] border-none hover:bg-[#e9ecf1]"
                                placeholder="% 0"
                              />
                              <p className="text-center mt-1">
                                {data.taxValue ? `(₹ ${taxFinalValue})` : "₹ 0"}
                              </p>
                            </td>
                            <td className="table-data font-medium text-center">
                              <Input
                                name="totalAmount"
                                value={data.totalAmount}
                                className="p-2 h-[35px] purchase-orders-inputs bg-[#e9ecf1] border-none focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                                placeholder="Enter price"
                                prefix={"₹"}
                                disabled={
                                  linkInvoices &&
                                  linkInvoices.value !== undefined
                                }
                                onChange={(e) =>
                                  itemSelectedChange(e, "totalAmount", index)
                                }
                              />
                            </td>
                            <td className="table-data font-medium text-center">
                              <DeleteOutlined
                                onClick={() => removeItemsData(index)}
                                type="primary"
                                disabled={
                                  linkInvoices &&
                                  linkInvoices.value !== undefined
                                }
                                className="ml-3 border rounded-md p-2 text-[red] cursor-pointer"
                                size={"large"}
                              />
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr key={0}>
                        <td colSpan={11} className="text-center">
                          {/* No Data Found */}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </Col>
              {linkInvoices && linkInvoices.value !== undefined ? (
                ""
              ) : (
                <Col span={24} className="mt-2 p-2">
                  <Row>
                    <Col span={18}>
                      <div
                        onClick={() => {
                          setItemModal(true);
                          setScanQrModal(false);
                          dispatch(loadItems(salesReturnList));
                        }}
                        className="text-center purchase-label text-[15px] text-[#488dff] cursor-pointer border border-dashed border-1 border-blue-400 pt-3 pb-3 pl-10 pr-10"
                      >
                        <PlusOutlined /> Add Item
                      </div>
                    </Col>
                    <Col span={6} className="pl-4">
                      <div
                        onClick={() => {
                          setItemModal(true);
                          setScanQrModal(true);
                        }}
                        className="cursor-pointer flex border border-1 pt-1 pb-1 pl-5 pr-5"
                      >
                        <PiBarcodeBold size={40} className="mr-2" />
                        <h1 className="purchase-label text-[16px] mt-2 font-medium">
                          Scan Barcode
                        </h1>
                      </div>
                    </Col>
                  </Row>
                </Col>
              )}
            </Row>

            {/* Total section */}
            <Row className="bg-gray-50 p-2 border border-x-0 pl-5 pr-5 mt-3">
              <Col
                md={14}
                lg={14}
                xl={14}
                xxl={14}
                sm={24}
                xs={24}
                className={
                  media == "sm" || media == "xs"
                    ? "flex justify-center w-[100%] border border-b-1 border-t-0 border-x-0 pb-2"
                    : "flex justify-end"
                }
              >
                <div className="flex">
                  <h1
                    className={
                      media == "sm" || media == "xs"
                        ? "text-[14px] pr-2 purchase-label font-semibold"
                        : "text-[14px] pr-2 text-end purchase-label font-semibold"
                    }
                  >
                    SUB-Total
                  </h1>
                  {media === "sm" || media === "xs" ? (
                    ""
                  ) : (
                    <Divider
                      type={"vertical"}
                      className="total-purchase-orders-divider"
                    />
                  )}
                  {/* {media == "sm" || media == 'xs' ? "" : <Divider
                               // className="w-[110%] ml-[-24px]"
                               type={"vertical"}
                               className="total-purchase-orders-divider"
                             />} */}
                </div>
              </Col>
              <Col md={3} lg={3} xl={3} xxl={3} sm={24} xs={24}>
                <div
                  className={
                    media == "sm" || media == "xs"
                      ? "flex justify-center w-[100%] border border-b-1 border-t-0 border-x-0 pt-2 pb-2"
                      : "flex"
                  }
                >
                  <div className="flex">
                    <p className="text-[14px] pr-2 font-semibold">₹</p>
                    <h1 className="text-[14px] pr-2 text-end purchase-label font-semibold">
                      {itemSelectedRows && itemSelectedRows.length > 0
                        ? totals.discountPrice &&
                          totals.discountPrice.toFixed(2)
                        : // : itemSelectedRows.length > 1
                          // ? discountPriceTotal
                          0}
                      {/* ₹ {0} */}
                    </h1>
                  </div>
                  {media === "sm" || media === "xs" ? (
                    ""
                  ) : (
                    <Divider
                      type={"vertical"}
                      className="total-purchase-orders-divider"
                    />
                  )}
                </div>
              </Col>
              <Col md={3} lg={3} xl={3} xxl={3} sm={24} xs={24}>
                <div
                  className={
                    media == "sm" || media == "xs"
                      ? "flex justify-center w-[100%] border border-b-1 border-t-0 border-x-0 pt-2 pb-2"
                      : "flex"
                  }
                >
                  <div className="flex">
                    <p className="text-[14px] pr-2 font-semibold">₹</p>
                    <h1 className="text-[14px] pr-2 purchase-label font-semibold">
                      {itemSelectedRows && itemSelectedRows.length > 0
                        ? totals.taxValue && totals.taxValue.toFixed(2)
                        : // : itemSelectedRows.length > 1
                          // ? taxValueTotal
                          0}
                      {/* ₹ {taxValueTotal} */}
                    </h1>
                  </div>
                  {media === "sm" || media === "xs" ? (
                    ""
                  ) : (
                    <Divider
                      type={"vertical"}
                      className="total-purchase-orders-divider"
                    />
                  )}
                </div>
              </Col>
              <Col md={4} lg={4} xl={4} xxl={4} sm={24} xs={24}>
                <div
                  className={
                    media == "sm" || media == "xs"
                      ? "flex justify-center pt-2"
                      : "flex"
                  }
                >
                  <p className="text-[14px] pr-2 font-semibold">₹</p>
                  <h1 className="text-[14px] pr-2 purchase-label font-semibold">
                    {itemSelectedRows && itemSelectedRows.length > 0
                      ? totals.totalAmount && totals.totalAmount.toFixed(2)
                      : // : itemSelectedRows.length > 1
                        // ? selectedItemsTotal
                        0}
                    {/* ₹ {selectedItemsTotal} */}
                  </h1>
                </div>
              </Col>
            </Row>

            {/* Total section */}

            {/* Add notes, total section */}
            <Row className="border border-x-0 border-t-1 border-b-1">
              <Col
                span={12}
                className="border border-r-1 border-l-0 border-y-0"
              >
                <div className="p-6 border border-x-0 border-b-1 border-t-0">
                  {notesOpen === true ? (
                    <div className="mt-3">
                      <Typography className="input-label mb-1 flex justify-between">
                        Notes
                        <CloseCircleOutlined
                          onClick={() => setNotesOpen(false)}
                        />
                      </Typography>
                      <Input.TextArea
                        name="notes"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Enter your notes"
                        className="p-2 h-[35px] bg-[#e9ecf1] border-none focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                      />
                    </div>
                  ) : (
                    <div
                      style={{
                        fontFamily: "Poppins",
                        fontSize: "13px",
                      }}
                      onClick={() => setNotesOpen(true)}
                      className="mb-3 text-[#488dff] cursor-pointer"
                    >
                      <PlusOutlined /> Add Notes
                    </div>
                  )}
                  {termsOpen === true ? (
                    <div className="mt-3">
                      <Typography className="input-label mb-1 flex justify-between">
                        Terms and Conditions{" "}
                        <CloseCircleOutlined
                          onClick={() => setTermsOpen(false)}
                        />
                      </Typography>
                      <Input.TextArea
                        name="termsConditions"
                        value={termsConditions}
                        onChange={(e) => setTermsConditions(e.target.value)}
                        placeholder="Enter your terms & conditions"
                        className="p-3 h-[35px] bg-[#e9ecf1] border-none focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                      />
                    </div>
                  ) : (
                    <div
                      style={{
                        fontFamily: "Poppins",
                        fontSize: "13px",
                      }}
                      onClick={() => setTermsOpen(true)}
                      className="mt-3 text-[#488dff] cursor-pointer"
                    >
                      <PlusOutlined /> Add Terms and Conditions
                    </div>
                  )}
                </div>
              </Col>
              <Col
                span={12}
                className="border border-r-1 border-l-0 border-y-0"
              >
                <div
                  className={
                    linkInvoices && linkInvoices.value !== undefined
                      ? "pointer-events-none opacity-1"
                      : ""
                  }
                >
                  {/* Total , after gst section */}
                  {discount && discount.value === "Display Before Tax" ? (
                    <div className="p-3 border border-x-0 border-b-1 border-t-0">
                      {discountOpen === true ? (
                        <div className="w-[100%] flex mt-2">
                          <Select
                            allowClear
                            value={discount}
                            onChange={(e, options) => {
                              setDiscount({
                                label: options && options.label,
                                value: e,
                              });
                              // const updatedRows = calculateRows(0, 0);
                              // setItemSelectedRows(updatedRows);
                            }}
                            style={{
                              width: "50%",
                              height: 30,
                            }}
                            defaultValue={"Display After Tax"}
                            options={[
                              {
                                value: "Display Before Tax",
                                label: "Display Before Tax",
                              },
                              {
                                value: "Display After Tax",
                                label: "Display After Tax",
                              },
                            ]}
                          />
                          <Tooltip
                            title="Invoice discount will be split among items in the ratio of taxable amount"
                            placement="top"
                          >
                            <InfoCircleOutlined className="ml-3 16px mr-3" />
                          </Tooltip>
                          <Input
                            name="discountPercent"
                            value={totalSectionData.discountPercent}
                            onChange={(e) => handlePurchaseChange(e)}
                            type="text"
                            prefix={"% "}
                            disabled={
                              (totalSectionData.discountPercent &&
                                totalSectionData.discountPercent !== "0.00") ||
                              discountAmountMandatory.length === 0
                                ? false
                                : true
                            }
                            placeholder="0"
                            className=" w-[40%] focus:bg-[#e9ecf1] hover:bg-[#e9ecf1] bg-[#e9ecf1] mr-2 h-[25px]"
                          />
                          <p className="pr-2 pl-2 text-[16px] pt-2">{" / "}</p>
                          <Input
                            name="discountAmount"
                            value={totalSectionData.discountAmount}
                            onChange={(e) => handlePurchaseChange(e)}
                            type="text"
                            disabled={
                              (totalSectionData.discountAmount &&
                                totalSectionData.discountAmount !== "0.00") ||
                              discountAmountMandatory.length === 0
                                ? false
                                : true
                            }
                            prefix={"₹ "}
                            placeholder="0"
                            className="w-[40%] focus:bg-[#e9ecf1] hover:bg-[#e9ecf1] bg-[#e9ecf1] mr-2 h-[25px]"
                          />
                          <CloseCircleOutlined
                            className="w-[15%] pl-5"
                            onClick={() => {
                              setTotalSectionData({
                                ...totalSectionData,
                                discountAmount: "",
                                discountPercent: "",
                              });

                              const updatedRows = calculateRows(0, 0);
                              setItemSelectedRows(updatedRows);

                              setDiscountOpen(false);
                            }}
                          />
                        </div>
                      ) : (
                        <div className="flex justify-between mb-3 mt-2 text-[#488dff] cursor-pointer">
                          <div onClick={() => setDiscountOpen(true)}>
                            <PlusOutlined /> Add Discount
                          </div>
                          <div>-₹.{" 0 "}</div>
                        </div>
                      )}

                      {additionalChargesOpen === true ? (
                        <div className="w-[100%] flex mt-2">
                          <Input
                            name="chargesData"
                            value={totalSectionData.chargesData}
                            placeholder="Enter charge(eg: transport charge)"
                            onChange={(e) => handlePurchaseChange(e)}
                            className="w-[60%] pr-2 h-[30px] bg-[#e9ecf1] focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                          />
                          <Input
                            name="additionalCharges"
                            value={totalSectionData.additionalCharges}
                            onChange={(e) => handlePurchaseChange(e)}
                            addonAfter={
                              <Select
                                allowClear
                                value={additionalOptions}
                                onChange={(e) => setAdditionalOptions(e)}
                                style={{
                                  width: "160px",
                                  height: 25,
                                }}
                                defaultValue={"No Tax Applicable"}
                                options={[
                                  {
                                    value: "No Tax Applicable",
                                    label: "No Tax Applicable",
                                  },
                                ]}
                              />
                            }
                            type="text"
                            prefix={"₹ "}
                            placeholder="0"
                            className="w-[90%] pr-3 h-[25px]"
                          />
                          <CloseCircleOutlined
                            className="w-[10%] pl-3"
                            onClick={() => setAdditionalChargesOpen(false)}
                          />
                        </div>
                      ) : (
                        <div
                          onClick={() => setAdditionalChargesOpen(true)}
                          className="flex justify-between mb-4 text-[#488dff] cursor-pointer"
                        >
                          <div
                            style={{
                              fontFamily: "Poppins",
                              fontSize: "13px",
                            }}
                          >
                            <PlusOutlined /> Add Additional Charges
                          </div>
                          <div>
                            <h1>
                              ₹.
                              {totalSectionData.additionalCharges
                                ? totalSectionData.additionalCharges.toLocaleString(
                                    "en-IN"
                                  )
                                : 0}
                            </h1>
                          </div>
                        </div>
                      )}
                      {itemSelectedRows &&
                      itemSelectedRows.length > 0 &&
                      stateId !== partyModalData.billingState ? (
                        <>
                          <div className="mt-4 mb-1 cursor-pointer">
                            {commonTaxes && commonTaxes.length > 0
                              ? commonTaxes.map((data) => {
                                  const percentageValue = !isNaN(data.tax)
                                    ? parseFloat(data.tax)
                                    : 0;

                                  const percentageIndividual = percentageValue;
                                  const tavValueFinal = parseFloat(
                                    data.totalSum
                                  );
                                  return (
                                    <div className="flex justify-between">
                                      <h1 className="purchase-label text-[14px]">
                                        IGST @{percentageIndividual}
                                      </h1>
                                      <p className="text-[15px] flex font-semibold">
                                        ₹{" "}
                                        <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                          {data.totalSum
                                            ? tavValueFinal.toFixed(2)
                                            : 0}
                                        </p>
                                      </p>
                                    </div>
                                  );
                                })
                              : ""}
                          </div>
                          <div className="mb-3 cursor-pointer">
                            {uniqueTaxes && uniqueTaxes.length > 0
                              ? uniqueTaxes.map((data) => {
                                  const percentageValue = !isNaN(data.tax)
                                    ? parseFloat(data.tax)
                                    : 0;

                                  const percentageIndividual = percentageValue;
                                  const tavValueFinal = parseFloat(
                                    data.totalSum
                                  );
                                  return (
                                    <div className="flex justify-between">
                                      <h1 className="purchase-label text-[14px]">
                                        IGST @{percentageIndividual}
                                      </h1>
                                      <p className="text-[15px] flex font-semibold">
                                        ₹{" "}
                                        <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                          {data.totalSum
                                            ? tavValueFinal.toFixed(2)
                                            : 0}
                                        </p>
                                      </p>
                                    </div>
                                  );
                                })
                              : ""}
                          </div>{" "}
                        </>
                      ) : itemSelectedRows &&
                        itemSelectedRows.length > 0 &&
                        !isEmpty(itemSelectedRows[0].itemName) ? (
                        <>
                          <div className="mt-4 mb-1 cursor-pointer">
                            {commonTaxes && commonTaxes.length > 0
                              ? commonTaxes.map((data) => {
                                  const percentageValue = !isNaN(data.tax)
                                    ? parseFloat(data.tax)
                                    : 0;

                                  const percentageIndividual =
                                    percentageValue / 2;
                                  const tavValueFinal =
                                    parseFloat(data.totalSum) / 2;
                                  return (
                                    <div className="flex justify-between">
                                      <h1 className="purchase-label text-[14px]">
                                        SGST @{percentageIndividual}
                                      </h1>
                                      <p className="text-[15px] flex font-semibold">
                                        ₹{" "}
                                        <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                          {data.totalSum
                                            ? tavValueFinal.toFixed(2)
                                            : 0}
                                        </p>
                                      </p>
                                    </div>
                                  );
                                })
                              : ""}
                          </div>
                          <div className="mb-3 cursor-pointer">
                            {uniqueTaxes && uniqueTaxes.length > 0
                              ? uniqueTaxes.map((data) => {
                                  const percentageValue = !isNaN(data.tax)
                                    ? parseFloat(data.tax)
                                    : 0;

                                  const percentageIndividual =
                                    percentageValue / 2;
                                  const tavValueFinal =
                                    parseFloat(data.totalSum) / 2;
                                  return (
                                    <div className="flex justify-between">
                                      <h1 className="purchase-label text-[14px]">
                                        SGST @{percentageIndividual}
                                      </h1>
                                      <p className="text-[15px] flex font-semibold">
                                        ₹{" "}
                                        <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                          {data.totalSum
                                            ? tavValueFinal.toFixed(2)
                                            : 0}
                                        </p>
                                      </p>
                                    </div>
                                  );
                                })
                              : ""}
                          </div>
                          <div className="mt-4 mb-1 cursor-pointer">
                            {commonTaxes && commonTaxes.length > 0
                              ? commonTaxes.map((data) => {
                                  const percentageValue = !isNaN(data.tax)
                                    ? parseFloat(data.tax)
                                    : 0;

                                  const percentageIndividual =
                                    percentageValue / 2;
                                  const tavValueFinal =
                                    parseFloat(data.totalSum) / 2;
                                  return (
                                    <div className="flex justify-between">
                                      <h1 className="purchase-label text-[14px]">
                                        CGST @{percentageIndividual}
                                      </h1>
                                      <p className="text-[15px] flex font-semibold">
                                        ₹{" "}
                                        <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                          {data.totalSum
                                            ? tavValueFinal.toFixed(2)
                                            : 0}
                                        </p>
                                      </p>
                                    </div>
                                  );
                                })
                              : ""}
                          </div>
                          <div className="mb-3 cursor-pointer">
                            {uniqueTaxes && uniqueTaxes.length > 0
                              ? uniqueTaxes.map((data) => {
                                  const percentageValue = !isNaN(data.tax)
                                    ? parseFloat(data.tax)
                                    : 0;

                                  const percentageIndividual =
                                    percentageValue / 2;

                                  const tavValueFinal =
                                    parseFloat(data.totalSum) / 2;

                                  return (
                                    <div className="flex justify-between">
                                      <h1 className="purchase-label text-[14px]">
                                        CGST @{percentageIndividual}
                                      </h1>
                                      <p className="text-[15px] flex font-semibold">
                                        ₹{" "}
                                        <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                          {data.totalSum
                                            ? tavValueFinal.toFixed(2)
                                            : 0}
                                        </p>
                                      </p>
                                    </div>
                                  );
                                })
                              : ""}
                          </div>
                        </>
                      ) : (
                        ""
                      )}
                    </div>
                  ) : (
                    <div className="p-3 border border-x-0 border-b-1 border-t-0">
                      {additionalChargesOpen === true ? (
                        <div className="w-[100%] flex mt-2">
                          <Input
                            name="chargesData"
                            value={totalSectionData.chargesData}
                            placeholder="Enter charge(eg: transport charge)"
                            onChange={(e) => handlePurchaseChange(e)}
                            className="w-[60%] pr-2 h-[30px] bg-[#e9ecf1] focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                          />
                          <Input
                            name="additionalCharges"
                            value={totalSectionData.additionalCharges}
                            onChange={(e) => handlePurchaseChange(e)}
                            addonAfter={
                              <Select
                              allowClear
                                value={additionalOptions}
                                onChange={(e) => setAdditionalOptions(e)}
                                style={{
                                  width: "160px",
                                  height: 25,
                                }}
                                defaultValue={"No Tax Applicable"}
                                options={[
                                  {
                                    value: "No Tax Applicable",
                                    label: "No Tax Applicable",
                                  },
                                ]}
                              />
                            }
                            type="text"
                            prefix={"₹ "}
                            placeholder="0"
                            className="w-[90%] pr-3 h-[25px]"
                          />
                          <CloseCircleOutlined
                            className="w-[15%] pl-5"
                            onClick={() => {
                              setTotalSectionData({
                                ...totalSectionData,
                                discountAmount: "",
                                discountPercent: "",
                              });

                              const updatedRows = calculateRows(0, 0);
                              setItemSelectedRows(updatedRows);

                              setDiscountOpen(false);
                            }}
                          />
                        </div>
                      ) : (
                        <div
                          onClick={() => setAdditionalChargesOpen(true)}
                          className="flex justify-between mb-4 text-[#488dff] cursor-pointer"
                        >
                          <div
                            style={{
                              fontFamily: "Poppins",
                              fontSize: "13px",
                            }}
                          >
                            <PlusOutlined /> Add Additional Charges
                          </div>
                          <div>
                            <h1>
                              ₹.
                              {totalSectionData.additionalCharges
                                ? totalSectionData.additionalCharges.toLocaleString(
                                    "en-IN"
                                  )
                                : 0}
                            </h1>
                          </div>
                        </div>
                      )}
                      {itemSelectedRows &&
                      itemSelectedRows.length > 0 &&
                      stateId !== partyModalData.billingState ? (
                        <>
                          <div className="mt-4 mb-1 cursor-pointer">
                            {commonTaxes && commonTaxes.length > 0
                              ? commonTaxes.map((data) => {
                                  const percentageValue = !isNaN(data.tax)
                                    ? parseFloat(data.tax)
                                    : 0;

                                  const percentageIndividual = percentageValue;
                                  const tavValueFinal = parseFloat(
                                    data.totalSum
                                  );
                                  return (
                                    <div className="flex justify-between">
                                      <h1 className="purchase-label text-[14px]">
                                        IGST @{percentageIndividual}
                                      </h1>
                                      <p className="text-[15px] flex font-semibold">
                                        ₹{" "}
                                        <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                          {data.totalSum
                                            ? tavValueFinal.toFixed(2)
                                            : 0}
                                        </p>
                                      </p>
                                    </div>
                                  );
                                })
                              : ""}
                          </div>
                          <div className="mb-3 cursor-pointer">
                            {uniqueTaxes && uniqueTaxes.length > 0
                              ? uniqueTaxes.map((data) => {
                                  const percentageValue = !isNaN(data.tax)
                                    ? parseFloat(data.tax)
                                    : 0;

                                  const percentageIndividual = percentageValue;
                                  const tavValueFinal = parseFloat(
                                    data.totalSum
                                  );
                                  return (
                                    <div className="flex justify-between">
                                      <h1 className="purchase-label text-[14px]">
                                        IGST @{percentageIndividual}
                                      </h1>
                                      <p className="text-[15px] flex font-semibold">
                                        ₹{" "}
                                        <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                          {data.totalSum
                                            ? tavValueFinal.toFixed(2)
                                            : 0}
                                        </p>
                                      </p>
                                    </div>
                                  );
                                })
                              : ""}
                          </div>{" "}
                        </>
                      ) : itemSelectedRows &&
                        itemSelectedRows.length > 0 &&
                        !isEmpty(itemSelectedRows[0].itemName) ? (
                        <>
                          <div className="mt-4 mb-1 cursor-pointer">
                            {commonTaxes && commonTaxes.length > 0
                              ? commonTaxes.map((data) => {
                                  const percentageValue = !isNaN(data.tax)
                                    ? parseFloat(data.tax)
                                    : 0;

                                  const percentageIndividual =
                                    percentageValue / 2;
                                  const tavValueFinal =
                                    parseFloat(data.totalSum) / 2;
                                  return (
                                    <div className="flex justify-between">
                                      <h1 className="purchase-label text-[14px]">
                                        SGST @{percentageIndividual}
                                      </h1>
                                      <p className="text-[15px] flex font-semibold">
                                        ₹{" "}
                                        <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                          {data.totalSum
                                            ? tavValueFinal.toFixed(2)
                                            : 0}
                                        </p>
                                      </p>
                                    </div>
                                  );
                                })
                              : ""}
                          </div>
                          <div className="mb-3 cursor-pointer">
                            {uniqueTaxes && uniqueTaxes.length > 0
                              ? uniqueTaxes.map((data) => {
                                  const percentageValue = !isNaN(data.tax)
                                    ? parseFloat(data.tax)
                                    : 0;

                                  const percentageIndividual =
                                    percentageValue / 2;
                                  const tavValueFinal =
                                    parseFloat(data.totalSum) / 2;
                                  return (
                                    <div className="flex justify-between">
                                      <h1 className="purchase-label text-[14px]">
                                        SGST @{percentageIndividual}
                                      </h1>
                                      <p className="text-[15px] flex font-semibold">
                                        ₹{" "}
                                        <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                          {data.totalSum
                                            ? tavValueFinal.toFixed(2)
                                            : 0}
                                        </p>
                                      </p>
                                    </div>
                                  );
                                })
                              : ""}
                          </div>
                          <div className="mt-4 mb-1 cursor-pointer">
                            {commonTaxes && commonTaxes.length > 0
                              ? commonTaxes.map((data) => {
                                  const percentageValue = !isNaN(data.tax)
                                    ? parseFloat(data.tax)
                                    : 0;

                                  const percentageIndividual =
                                    percentageValue / 2;
                                  const tavValueFinal =
                                    parseFloat(data.totalSum) / 2;
                                  return (
                                    <div className="flex justify-between">
                                      <h1 className="purchase-label text-[14px]">
                                        CGST @{percentageIndividual}
                                      </h1>
                                      <p className="text-[15px] flex font-semibold">
                                        ₹{" "}
                                        <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                          {data.totalSum
                                            ? tavValueFinal.toFixed(2)
                                            : 0}
                                        </p>
                                      </p>
                                    </div>
                                  );
                                })
                              : ""}
                          </div>
                          <div className="mb-3 cursor-pointer">
                            {uniqueTaxes && uniqueTaxes.length > 0
                              ? uniqueTaxes.map((data) => {
                                  const percentageValue = !isNaN(data.tax)
                                    ? parseFloat(data.tax)
                                    : 0;

                                  const percentageIndividual =
                                    percentageValue / 2;

                                  const tavValueFinal =
                                    parseFloat(data.totalSum) / 2;

                                  return (
                                    <div className="flex justify-between">
                                      <h1 className="purchase-label text-[14px]">
                                        CGST @{percentageIndividual}
                                      </h1>
                                      <p className="text-[15px] flex font-semibold">
                                        ₹{" "}
                                        <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                          {data.totalSum
                                            ? tavValueFinal.toFixed(2)
                                            : 0}
                                        </p>
                                      </p>
                                    </div>
                                  );
                                })
                              : ""}
                          </div>
                        </>
                      ) : (
                        ""
                      )}
                      {discountOpen === true ? (
                        <div className="w-[100%] flex mt-4">
                          <Select 
                           allowClear
                            value={discount}
                            onChange={(e, options) => {
                              setDiscount({
                                label: options && options.label,
                                value: e,
                              });
                              setTotalSectionData({
                                ...totalSectionData,
                                discountAmount: 0,
                                discountPercent: 0,
                              });
                              // if (options.label === "Display Before Tax") {
                              //   const updatedRows = calculateRows(
                              //     totalSectionData.discountAmount,
                              //     totalSectionData.discountPercent
                              //   );
                              //   setItemSelectedRows(updatedRows);
                              // }
                            }}
                            style={{
                              width: "50%",
                              height: 30,
                            }}
                            defaultValue={"Display After Tax"}
                            options={[
                              {
                                value: "Display Before Tax",
                                label: "Display Before Tax",
                              },
                              {
                                value: "Display After Tax",
                                label: "Display After Tax",
                              },
                            ]}
                          />
                          <Tooltip
                            title="Invoice discount will be split among items in the ratio of taxable amount"
                            placement="top"
                          >
                            <InfoCircleOutlined className="ml-3 16px mr-3" />
                          </Tooltip>
                          <Input
                            name="discountPercent"
                            value={totalSectionData.discountPercent}
                            onChange={(e) => handlePurchaseChange(e)}
                            type="text"
                            prefix={"% "}
                            placeholder="0"
                            className=" w-[40%] focus:bg-[#e9ecf1] hover:bg-[#e9ecf1] bg-[#e9ecf1] mr-2 h-[25px]"
                          />
                          <p className="pr-2 pl-2">{" / "}</p>
                          <Input
                            name="discountAmount"
                            value={totalSectionData.discountAmount}
                            onChange={(e) => handlePurchaseChange(e)}
                            type="text"
                            prefix={"₹ "}
                            placeholder="0"
                            className="w-[40%] focus:bg-[#e9ecf1] hover:bg-[#e9ecf1] bg-[#e9ecf1] mr-2 h-[25px]"
                          />
                          <CloseCircleOutlined
                            className="w-[15%] pl-5"
                            onClick={() => {
                              setTotalSectionData({
                                ...totalSectionData,
                                discountAmount: "",
                                discountPercent: "",
                              });
                              setDiscountOpen(false);
                            }}
                          />
                        </div>
                      ) : (
                        <div className="flex justify-between mb-3 mt-2 text-[#488dff] cursor-pointer">
                          <div
                            style={{
                              fontFamily: "Poppins",
                              fontSize: "13px",
                            }}
                            onClick={() => setDiscountOpen(true)}
                          >
                            <PlusOutlined /> Add Discount
                          </div>
                          <div>-₹.{" 0 "}</div>
                        </div>
                      )}
                    </div>
                  )}
                  <div className="p-6 border border-x-0 border-b-1 border-t-0">
                    <div className="w-[100%] mt-2 purchase-label flex justify-between mb-3 cursor-pointer">
                      <Checkbox
                        type="checkbox"
                        name="autoRoundfOff"
                        height={14}
                        width={14}
                        checked={autoRoundOff}
                        // value={autoRoundOff}
                        onChange={(e) => {
                          setAutoRoundOff(e.target.checked);
                          const isAutoRoundoffAmount =
                            e.target.checked === true
                              ? parseFloat(totalAmountRoundoff - netAmount)
                              : 0;
                          if (e.target.checked === true) {
                            setTotalSectionData({
                              ...totalSectionData,
                              autoRoundOffValue: isAutoRoundoffAmount,
                            });
                          } else {
                            setTotalSectionData({
                              ...totalSectionData,
                              autoRoundOffValue: isAutoRoundoffAmount,
                            });
                          }
                        }}
                        className="w-[50%] text-[#084d7b]"
                      >
                        <p
                          style={{
                            fontFamily: "Poppins",
                          }}
                          className={
                            autoRoundOff === false
                              ? "mt-2 mb-2 text-[13px]"
                              : "mb-2 mt-3 text-[13px]"
                          }
                        >
                          {" "}
                          Auto Round Off{" "}
                        </p>
                      </Checkbox>
                      {autoRoundOff === false ? (
                        <Input
                          name="autoRoundOffValue"
                          value={totalSectionData.autoRoundOffValue}
                          onChange={(e) => handlePurchaseChange(e)}
                          addonBefore={
                            <Select
                              value={autoRoundOffMethod}
                              onChange={(e, options) =>
                                setAutoRoundOffMethod({
                                  value: e,
                                  label: options.label,
                                })
                              }
                              style={{
                                width: 100,
                                height: 25,
                                fontFamily: "Poppins",
                              }}
                              options={[
                                {
                                  value: "add",
                                  label: "+ Add",
                                },
                                {
                                  value: "reduce",
                                  label: "- Reduce",
                                },
                              ]}
                            />
                          }
                          type="text"
                          prefix={"₹ "}
                          placeholder="0"
                          className="w-[50%] h-[25px]"
                        />
                      ) : (
                        ""
                      )}
                    </div>
                    <div
                      // onClick={() => setAdditionalChargesOpen(true)}
                      className="mt-3 font-semibold flex justify-between"
                    >
                      <h1 className="w-[50%] purchase-label text-[14px] mt-1">
                        Total Amount
                      </h1>
                      <h1 className="text-[16px]">
                        ₹.{" "}
                        {itemSelectedRows &&
                        itemSelectedRows.length > 0 &&
                        autoRoundOff
                          ? totalAmountRoundoff
                          : itemSelectedRows &&
                            itemSelectedRows.length > 0 &&
                            !autoRoundOff
                          ? netAmount && netAmount.toFixed(2)
                          : 0}
                      </h1>
                    </div>
                    {/* amount fully paid section */}
                  </div>
                  <div
                    // onClick={() => setAdditionalChargesOpen(true)}
                    className="mt-2 pb-5 border border-b-1 border-x-0 border-t-0 purchase-label mb-3 cursor-pointer"
                  >
                    <div className="mb-2 flex purchase-label text-[12px] justify-end pr-3">
                      Mark as Fully Paid
                      <Checkbox
                        type="checkbox"
                        name="fullyPaid"
                        height={14}
                        width={14}
                        // defaultChecked
                        checked={fullyPaid}
                        onChange={(e) => {
                          setFullyPaid(e.target.checked);
                          const totalReceivedAmount =
                            itemSelectedRows &&
                            itemSelectedRows.length > 0 &&
                            autoRoundOff === true
                              ? totalAmountRoundoff
                              : itemSelectedRows &&
                                itemSelectedRows.length > 0 &&
                                !autoRoundOff
                              ? netAmount && netAmount.toFixed(2)
                              : 0;
                          if (e.target.checked === true) {
                            setAmountPaid(totalReceivedAmount);
                          } else {
                            setAmountPaid(0);
                          }
                        }}
                        className="pl-2 text-[#084d7b]"
                      />
                    </div>
                    <div className="mt-2 w-[100%] pr-3 pl-3 pt-3 mb-5 flex justify-between">
                      <h1 className="w-[40%] font-normal purchase-label text-[12px] pl-3 mt-2">
                        Amount Received
                      </h1>
                      <Input
                        name="amountPaid"
                        value={amountPaid}
                        disabled={fullyPaid === true ? true : false}
                        onChange={(e) => setAmountPaid(e.target.value)}
                        addonAfter={
                          <Select
                            allowClear
                            value={amountPaidList}
                            disabled={fullyPaid === true ? true : false}
                            onChange={(value, options) => {
                              setAmountPaidList({
                                value: value,
                                label: options && options.label,
                              });
                              dispatch(
                                loadPartyAccountList({
                                  organizationId: organizationId,
                                })
                              );
                              setAccountDetails([]);
                            }}
                            style={{
                              width: 100,
                              height: 25,
                            }}
                            // defaultValue={"cash"}
                            options={
                              recordsMetaData
                                ? recordsMetaData.paymentModeOptions
                                : []
                            }
                          />
                        }
                        type="text"
                        prefix={"₹ "}
                        placeholder="0"
                        className="w-[60%] h-[25px]"
                      />
                    </div>
                    <div className="mt-2 mb-5 pr-3 pl-2 flex justify-end">
                      {amountPaidList !== "" &&
                      amountPaidList.value !== "66c9bd5ab3fca462ca48a87e" ? (
                        <Select
                          allowClear
                          className={
                            media == "xs" || media == "sm"
                              ? "h-[40px] w-[100%]"
                              : "h-[40px] w-[60%]"
                          }
                          value={accountDetails}
                          onChange={(e, options) =>
                            setAccountDetails({
                              value: e,
                              label: options && options.label,
                            })
                          }
                          options={partyAccountList}
                          rootClassName="purchase-label"
                          placeholder="Select Accounts"
                        />
                      ) : (
                        ""
                      )}
                    </div>
                  </div>
                  <div
                    // onClick={() => setAdditionalChargesOpen(true)}
                    className="border border-b-1 border-x-0 border-t-0 mb-1 cursor-pointer"
                  >
                    <div className="w-[100%] pr-3 pl-3 mb-3 flex justify-between">
                      <h1 className="w-[40%] font-normal purchase-label text-[12px] pl-3 mt-1">
                        Balance Amount
                      </h1>
                      <h1 className="text-[16px] font-semibold">
                        ₹.{" "}
                        {itemSelectedRows &&
                        itemSelectedRows.length > 0 &&
                        (fullyPaid == "" || fullyPaid == false) &&
                        autoRoundOff === true
                          ? Math.round(totalBalanceAmount)
                          : itemSelectedRows &&
                            itemSelectedRows.length > 0 &&
                            !autoRoundOff
                          ? totalBalanceAmount &&
                            totalBalanceAmount
                              .toFixed(2)
                              .toLocaleString("en-IN")
                          : 0}
                      </h1>
                    </div>
                  </div>
                </div>
                <div className="mt-3 p-3 text-[14px] mb-2 purchase-label mb-3 cursor-pointer">
                  <div className="flex justify-end">
                    <h1>Authorized signatory for</h1>
                    <p className="font-semibold ml-2">{organizationName}</p>
                  </div>
                  <div className="flex justify-end mt-2 mb-2 ml-10">
                    <Upload
                      // action="https://660d2bd96ddfa2943b33731c.mockapi.io/api/upload"
                      listType="picture-card"
                      // fileList={fileList}
                      accept=".png, .jpeg"
                      maxCount={1}
                      // onPreview={handlePreview}
                      onChange={handleImageChange}
                      showUploadList={{
                        showDownloadIcon: true,
                        showRemoveIcon: false,
                      }}
                      beforeUpload={() => false}
                      onRemove={false}
                    >
                      {fileList.length >= 1 ? null : uploadButton}
                    </Upload>
                    {previewImage == "" &&
                    updatedData !== undefined &&
                    updatePreviewImage !== "" ? (
                      <Image src={updatePreviewImage} height={50} width={100} />
                    ) : !isEmpty(previewImage) ? (
                      <Image
                        wrapperStyle={{
                          display: "none",
                        }}
                        // preview={{
                        //   visible: previewOpen,
                        //   onVisibleChange: (visible) =>
                        //     setPreviewOpen(visible),
                        //   afterOpenChange: (visible) =>
                        //     !visible && setPreviewImage(""),
                        // }}
                        src={previewImage}
                      />
                    ) : (
                      ""
                    )}
                  </div>
                </div>
              </Col>
            </Row>
          </Col>
        </div>

        {/* settings Field Modal */}
        <Modal
          open={settingsFieldModal}
          title={
            <span className="font-label">Quick Sales Return Settings</span>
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
                Sales Return Prefix & Invoice Number
              </h1>
              <Switch
                value={invoiceShow}
                onChange={(checked) => setInvoiceShow(checked)}
              />
            </div>
            {invoiceShow ? (
              <Row className="mt-2">
                <Col span={8} className="pr-3">
                  <Typography
                    style={{
                      fontFamily: "Poppins",
                    }}
                    className="mb-1"
                  >
                    Prefix
                  </Typography>

                  <Input
                    name="prefix"
                    value={prefixSettings.prefix}
                    onChange={(e) => handleChange(e)}
                    placeholder="Enter Prefix"
                    className="p-2"
                  />
                  {prefixValidations === true &&
                  invoiceShow &&
                  isEmpty(prefixSettings.prefix) ? (
                    <p className="text-[red] text-[12px]">
                      The Prefix field is required
                    </p>
                  ) : (
                    ""
                  )}
                </Col>
                <Col span={8}>
                  <Typography
                    style={{
                      fontFamily: "Poppins",
                    }}
                    className="mb-1"
                  >
                    Sequence Number
                  </Typography>

                  <Input
                    name="seqNo"
                    value={prefixSettings.seqNo}
                    onChange={(e) => handleChange(e)}
                    placeholder="Enter Seq No"
                    className="p-2"
                  />
                  {prefixValidations === true &&
                  invoiceShow &&
                  isEmpty(prefixSettings.seqNo) ? (
                    <p className="text-[red] text-[12px]">
                      The seq no field is required
                    </p>
                  ) : (
                    ""
                  )}
                </Col>
                <Col span={24} className="mt-2">
                  <Typography
                    style={{
                      fontFamily: "Poppins",
                    }}
                    className="mb-1"
                  >
                    Sales Invoice Number:{" "}
                    {prefixSettings.prefix && prefixSettings.seqNo
                      ? prefixSettings.prefix + "" + prefixSettings.seqNo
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

        {/* create party modal */}

        <Modal
          open={createPartyModal}
          title={
            partyMode === "Update" ? (
              <span className="font-label">Update New Party</span>
            ) : (
              <span className="font-label">Create New Party</span>
            )
          }
          // title={
          //   partyMode === "Update"
          //     ? "Update New Customer"
          //     : "Create New Customer"
          // }
          onOk={() => {
            if (!isEmpty(partyModalData.partyName)) {
              if (partyMode === "Update") {
                updatePartiesApi();
              } else {
                createPartiesApi();
              }
            } else {
              toast.error("customer Name field is required");
            }
          }}
          closeIcon
          maskClosable={false}
          okText={partyMode === "Update" ? "Update" : "Save"}
          width={600}
          className="mt-[-70px]"
          onCancel={() => setCreatePartyModal(false)}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              <CancelBtn />
              <OkBtn />
            </>
          )}
        >
          <Divider
            style={{ borderWidth: "0.2px", width: "109%", marginLeft: "-24px" }}
          />
          <Col span={24}>
            <Row className="mt-2 mb-2">
              <Col span={24} className="">
                <Typography className="text-[gray] input-required-label uppercase flex">
                  Customer Name
                  <p className="text-[red]">*</p>
                </Typography>
                <Input
                  name="partyName"
                  value={partyModalData.partyName}
                  onChange={(e) => handleModalChange(e)}
                  placeholder="Enter name"
                  className="p-2"
                />
                <p className="text-start text-[red] mt-2 mb-3">
                  {validations && !isEmpty(partyModalData.partyName)
                    ? "the party name field is required"
                    : ""}
                </p>
              </Col>
              <Col span={24} className="mt-2">
                <Typography className="text-[gray] input-label mb-1 uppercase">
                  Mobile Number
                </Typography>
                <Input
                  name="mobile"
                  value={partyModalData.mobile}
                  onChange={(e) => handleModalChange(e)}
                  placeholder="Enter Mobile No"
                  className="p-2"
                  maxLength={10}
                />
                <p className="text-start text-[red] mt-2 mb-3">
                  {validations && !isEmpty(partyModalData.mobile)
                    ? "the party name field is required"
                    : ""}
                </p>
              </Col>
              <Col span={24} className="mt-3">
                <div className="">
                  {addAddressShow === true ? (
                    <Row>
                      <Col
                        span={24}
                        className="mt-2 bg-[#f3f3f3] rounded-md p-2 flex justify-between cursor-pointer"
                      >
                        <h1
                          style={{
                            fontFamily: "Poppins",
                            fontSize: "13px",
                          }}
                        >
                          Add Address
                        </h1>
                        <p
                          className="text-[#df121c]"
                          style={{
                            fontFamily: "Poppins",
                            fontSize: "13px",
                          }}
                          onClick={() => setAddAddressShow(false)}
                        >
                          Remove
                        </p>
                      </Col>
                      <Col span={24} className="mt-3">
                        <Typography className="text-[gray] flex input-required-label uppercase">
                          Billing Address
                          <p className="text-[#df121c]">*</p>
                        </Typography>
                        <Input.TextArea
                          name="billingAddress"
                          value={partyModalData.billingAddress}
                          onChange={(e) => handleModalChange(e)}
                          placeholder="Enter Billing Address"
                          className="p-3 h-[35px]"
                        />
                        <p className="text-start text-[red] mt-2 mb-3">
                          {validations && !isEmpty(partyModalData.partyName)
                            ? "the billing address field is required"
                            : ""}
                        </p>
                      </Col>
                      <Col span={12} className="mt-2 pr-3">
                        <Typography className="text-[gray] input-label uppercase mb-1">
                          State
                        </Typography>
                        <Select
                        allowClear
                          style={{
                            width: 250,
                            height: 40,
                          }}
                          value={stateData}
                          onChange={(e) => setStateData(e)}
                          placeholder="Select State"
                          options={
                            recordsMetaData ? recordsMetaData.stateOptions : []
                          }
                        />
                      </Col>
                      <Col span={12} className="mt-2 pl-3">
                        <Typography className="text-[gray] input-label uppercase mb-1">
                          Pincode
                        </Typography>
                        <Input
                          name="pincode"
                          value={pincode}
                          onChange={(e) => {
                            const name = "pincode";
                            const validationRules = {
                              pincode: /^[0-9]*$/,
                            };
                            if (validationRules[name]) {
                              if (
                                validationRules[name].test(e.target.value) ||
                                e.target.value === ""
                              ) {
                                setPincode(e.target.value);
                              }
                            }

                            axios
                              .get(
                                `https://api.postalpincode.in/pincode/${e.target.value}`
                              )
                              .then((res) => {
                                if (e.target.value.length === 6) {
                                  setPartyModalData({
                                    ...partyModalData,
                                    cityName:
                                      res &&
                                      res.data &&
                                      res.data.length > 0 &&
                                      res.data[0].PostOffice !== null
                                        ? res.data[0].PostOffice[0].District
                                        : "",
                                  });
                                } else {
                                  setPartyModalData({
                                    ...partyModalData,
                                    cityName: "",
                                  });
                                }
                              });
                          }}
                          maxLength={6}
                          placeholder="Enter pincode"
                          className="p-2 text-semibold"
                        />
                      </Col>
                      <Col span={24} className="mt-2">
                        <Typography className="text-[gray] input-label uppercase">
                          City
                        </Typography>
                        <Input
                          name="cityName"
                          value={partyModalData.cityName}
                          onChange={(e) => handleModalChange(e)}
                          placeholder="Enter City"
                          className="p-2 text-semibold"
                        />
                      </Col>
                      <Col span={24} className="mt-3 mb-1">
                        <div className="flex">
                          <Checkbox
                            type="checkbox"
                            name="sameAs"
                            height={14}
                            width={14}
                            defaultChecked
                            value={sameAs}
                            onChange={(e) => setSameAs(e.target.checked)}
                            className="text-[#084d7b]"
                          >
                            Same as Billing Address
                          </Checkbox>
                        </div>
                      </Col>
                    </Row>
                  ) : (
                    <div
                      onClick={() => setAddAddressShow(true)}
                      className="mb-3 flex text-[#488dff] cursor-pointer"
                      style={{
                        fontFamily: "Poppins",
                      }}
                    >
                      <PlusOutlined /> Add Address{" "}
                      <p className="text-[#df121c]">*</p>
                    </div>
                  )}
                  {addGstShow === true ? (
                    <Row>
                      <Col
                        span={24}
                        className="mt-2 bg-[#f3f3f3] rounded-md p-2 flex justify-between cursor-pointer"
                      >
                        <h1
                          style={{
                            fontFamily: "Poppins",
                            fontSize: "13px",
                          }}
                        >
                          Add GST (Optional)
                        </h1>
                        <p
                          style={{
                            fontFamily: "Poppins",
                            fontSize: "13px",
                          }}
                          className="text-[#df121c]"
                          onClick={() => setAddGstShow(false)}
                        >
                          Remove
                        </p>
                      </Col>

                      <Col span={24} className="mt-2">
                        <Typography className="text-[gray] input-label uppercase">
                          GSTIN
                        </Typography>
                        <Input
                          name="gstIn"
                          value={partyModalData.gstIn}
                          onChange={(e) => handleModalChange(e)}
                          placeholder="Enter gstIn"
                          className="p-2 text-semibold"
                        />
                      </Col>
                    </Row>
                  ) : (
                    <div
                      onClick={() => setAddGstShow(true)}
                      className="mt-3 text-[#488dff] cursor-pointer"
                      style={{
                        fontFamily: "Poppins",
                      }}
                    >
                      <PlusOutlined /> Add GSTIN (Optional)
                    </div>
                  )}
                </div>
              </Col>
            </Row>
          </Col>
          <Col
            span={24}
            className="mt-3 mb-2 bg-[#ffb8001a] purchase-label text-[12px] terms-conditions-card pr-3"
          >
            <h1 className="flex justify-center font-bold ml-15">
              <p
                style={{
                  fontFamily: "Poppins",
                  fontSize: "13px",
                }}
                className="flex font-medium ml-2"
              >
                You can add Custom Fields from
                <p className="cursor-pointer flex ml-1 text-[blue]">
                  Party settings
                </p>
              </p>
            </h1>
          </Col>

          <Divider
            style={{ borderWidth: "0.2px", width: "109%", marginLeft: "-24px" }}
          />
        </Modal>
        {/* Add Serial Numbers Modal */}
        <Modal
          open={quantityShow}
          title="Add Serial Numbers"
          onOk={() => setQuantityShow(false)}
          closeIcon
          maskClosable={false}
          okText={"Save"}
          onCancel={() => setQuantityShow(false)}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              <CancelBtn />
              <OkBtn />
            </>
          )}
        >
          <Divider
            style={{
              borderWidth: "0.2px",
              width: "110%",
              marginLeft: "-24px",
              marginTop: "-6px",
            }}
          />
          <Col span={24}>
            <Row>
              <Col span={24} className="pr-4 mb-2">
                <Typography className="purchase-label mb-2">
                  Item Name
                </Typography>
                <Typography className="purchase-label font-semibold text-[14px] mb-1">
                  Crab
                </Typography>
              </Col>
              <Col span={12} className="pr-4 mb-2">
                <Typography className="purchase-label mb-1">
                  {" "}
                  Quantity
                </Typography>

                <Input
                  name="serialOpenStock"
                  value={serialOpenStock}
                  onChange={(e) => setSerialOpenStock(e.target.value)}
                  suffix={
                    <div className="bg-[#e9e9e9] h-[38px] mr-[-8px] pr-[6px] pl-[6px]">
                      {" "}
                      <h1 className="h-[20px] mt-[6px]">PCS</h1>
                    </div>
                  }
                  type="text"
                  className="p-2"
                  placeholder=""
                />
              </Col>

              <Col span={24} className="pr-4 mb-2">
                <div>
                  <table className="table-purchase-serial table-responsive">
                    <thead>
                      <tr className="table-row">
                        <th className="table-head">IMEI/Serial No</th>
                        <th className="table-head">Date Created</th>
                        <th className="table-head"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {serialData.map((data, index) => {
                        return (
                          <tr key={index} className="">
                            <td className="table-sales-invoice-items-data flex justify-between">
                              <Input
                                name="serialNo"
                                value={data.fieldName}
                                placeholder="Enter Custom Field name"
                                // className="w-[90%]"
                                onChange={(e) =>
                                  handleSerialDataChange(e, "serialNo", index)
                                }
                              />
                            </td>
                            <td className="table-sales-invoice-items-data">
                              {moment().format("Do MMM YYYY")}{" "}
                            </td>
                            <td className="table-sales-invoice-items-data">
                              {" "}
                              <DeleteOutlined
                                onClick={() => removeSerialData(index)}
                                type="primary"
                                className="ml-3 p-2 cursor-pointer"
                                size={"large"}
                              />{" "}
                            </td>
                          </tr>
                        );
                      })}

                      <tr>
                        <td className="table-sales-invoice-items-data">
                          <div
                            onClick={() => addSerialData()}
                            className="cursor-pointer text-[#1677ff]"
                          >
                            <PlusOutlined className="mr-2" />
                            Add New Serial No
                          </div>
                        </td>
                        <td
                          className="table-sales-invoice-items-data"
                          colSpan={2}
                        >
                          <div className="flex">
                            <BiQrScan className="mr-2 mt-1" />
                            <p>Scan Serial No</p>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </Col>
            </Row>
          </Col>

          <Divider
            style={{
              borderWidth: "0.2px",
              marginTop: "-8px",
              width: "110%",
              marginLeft: "-24px",
            }}
          />
        </Modal>
        {/* Page Routing */}
        <Modal
          open={pageRouting}
          onOk={() => {
            setPageRouting(false);
            history.push("/sales-return");
          }}
          closeIcon
          maskClosable={false}
          rootClassName="p-15 h-[300px]"
          okText={"Yes, Leave"}
          cancelText={"No, Stay"}
          onCancel={() => setPageRouting(false)}
          footer={(_, { OkBtn, CancelBtn }) => (
            <div className="text-center flex justify-center">
              <div className="mr-3">
                <OkBtn />
              </div>
              <CancelBtn />
            </div>
          )}
          width={500}
        >
          <div
            className="text-center w-[100%]"
            style={{
              fontFamily: "Poppins",
            }}
          >
            <ExclamationCircleOutlined className="mb-2 text-center text-[#f1c40f] font-bold text-[44px]" />
            <h1 className="text-center text-[18px] font-bold">
              Are you sure you want to leave this page?
            </h1>
            <p className="text-center text-[14px] mt-2">
              All unsaved changes will be lost!
            </p>
          </div>
        </Modal>
        {/* Purchase price Modal */}
        <Modal
          open={purchasePriceModal}
          title="Hide the Purchase price"
          onOk={() => {
            setPurchasePriceModal(false);
          }}
          closeIcon
          maskClosable={false}
          okText={"Save"}
          onCancel={() => setPurchasePriceModal(false)}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              <CancelBtn />
              <OkBtn />
            </>
          )}
        >
          <Divider
            style={{
              borderWidth: "0.2px",
              width: "110%",
              marginLeft: "-24px",
              marginTop: "-4px",
            }}
          />

          <Col span={24} className="mb-10">
            <div
              style={{
                fontFamily: "Poppins",
              }}
            >
              <Typography className="text-center text-[14px] purchase-label">
                Are you sure you want to hide the
              </Typography>
              <Typography className="text-center ml-2  purchase-label font-semibold text-[14px]">
                purchase price in Invoice .?
              </Typography>
            </div>
          </Col>
        </Modal>

        {/* <CreateItems
          routeName="PurchaseOrders"
          modalOpen={createItemModal}
          modalClose={handleClose}
        /> */}
      </Row>
      {/* item create Modal */}
      <Modal
        open={itemModal}
        title={<span className="font-label">Add Items</span>}
        onOk={() => setItemModal(false)}
        closeIcon
        maskClosable={false}
        okText={"Done"}
        width={"80%"}
        className="mt-[-60px]"
        onCancel={() => setItemModal(false)}
        footer={(_, { OkBtn, CancelBtn }) => (
          <>
            <CancelBtn />
            <OkBtn />
          </>
        )}
      >
        <Divider className="purchase-divider" />
        <Col span={24} className="mt-[-10px]">
          <Row>
            <Col span={8} className="pr-3">
              <AutoComplete
                // options={itemOptions}
                style={{
                  width: 170,
                  marginRight: "10px",

                  fontFamily: "Poppins",
                }}
              >
                <Input.Search
                  size="large"
                  name="itemSearch"
                  value={itemSearch}
                  onChange={(e) => handleItemSearch(e)}
                  placeholder="Search Items"
                  className="purchase-label"
                />
              </AutoComplete>
            </Col>
            {scanQrModal === true ? (
              <Col span={6} className="pr-3"></Col>
            ) : (
              <Col span={6} className="pr-3">
                <Select
                  style={{
                    width: 220,
                    height: 40,
                  }}
                  value={itemCategory}
                  onChange={(e) => {
                    setItemCategory(e);
                    if (!isEmpty(e)) {
                      const filterRows =
                        itemRows.length > 0 &&
                        itemRows.filter((data) => data.categoryId === e);
                      const filteredData = filterRows.length > 0 && filterRows;
                      setItemRows(filteredData);
                    }
                  }}
                  suffixIcon={
                    !isEmpty(itemCategory) ? (
                      <CloseCircleOutlined
                        onClick={() => {
                          setItemCategory([]);
                          setItemRows(itemsDataTable);
                        }}
                        className="text-[12px]"
                      />
                    ) : (
                      <SearchOutlined className="text-[12px]" />
                    )
                  }
                  className="purchase-label"
                  placeholder="Select Category"
                  dropdownRender={(menu) => (
                    <>
                      {menu}
                      <Divider
                        style={{
                          margin: "8px 0",
                        }}
                      />
                      <div className="w-[100%]">
                        <Button
                          type="dashed"
                          className="w-[100%]"
                          style={{
                            fontFamily: "Poppins",
                          }}
                          icon={<PlusOutlined />}
                          onClick={() => {
                            setItemCategoryModal(true);
                            setCategoryAdditionalFields(false);
                          }}
                        >
                          Add item
                        </Button>
                      </div>
                    </>
                  )}
                  options={categoryOptions}
                />
              </Col>
            )}
            <Col
              md={10}
              lg={10}
              xl={10}
              xxl={10}
              sm={24}
              xs={24}
              className="flex justify-end"
            >
              {" "}
              <div
                onClick={() => setCreateItemModal(true)}
                className="w-[60%] purchase-label text-[13px] border text-[#1677ff] border-blue-400 text-center  rounded-md pl-8 pr-8 p-2 cursor-pointer"
              >
                <PlusOutlined className="mr-1" /> Create New Item
              </div>
            </Col>
          </Row>
          <Row>
            <Col
              span={24}
              className={
                itemRows && (itemRows.length === 1 || itemRows.length === 2)
                  ? "add-purchase-invoice-serial-main-details"
                  : "add-purchase-invoice-serial-item-main mt-3"
              }
            >
              <table
                className={
                  itemRows && (itemRows.length === 1 || itemRows.length === 2)
                    ? "add-purchase-invoice-item-main-two-array"
                    : "add-purchase-invoice-item-main table-responsive"
                }
              >
                <thead>
                  <tr>
                    <th className="w-[15%] table-purchase-head uppercase text-[12px] font-medium">
                      Item Name
                    </th>
                    <th className="w-[10%] table-purchase-head uppercase text-[12px] font-medium">
                      Item Code
                    </th>
                    <th className="w-[10%] table-purchase-head uppercase text-[12px] font-medium">
                      Sales Price
                    </th>
                    <th className="table-purchase-head mt-1 flex uppercase text-[12px] font-medium">
                      <h1> Purchase Price </h1>{" "}
                      <CloseCircleOutlined
                        // onClick={() => setSalesPriceModal(true)}
                        className="text-[10px] ml-2 text-[black]"
                      />
                    </th>

                    <th className="w-[15%] table-purchase-head uppercase text-[12px] font-medium">
                      Current Stock
                    </th>
                    <th className="w-[35%] table-purchase-head uppercase text-[12px] font-medium">
                      Quantity
                    </th>

                    {/* <th className="table-head uppercase text-[12px] font-medium">
                        <div
                          className="cursor-pointer"
                          onClick={() => setColumnSettings(true)}
                        >
                          
                        </div>
                      </th> */}
                  </tr>
                </thead>
                <tbody>
                  {scanQrModal === true ? (
                    <tr key={0} className="text-center">
                      <td
                        colSpan={7}
                        className="cursor-pointer text-center pt-5 pb-5 pl-5 pr-5"
                      >
                        <Image
                          src={qrCodeLogo}
                          preview={false}
                          width={350}
                          height={100}
                        />
                      </td>
                    </tr>
                  ) : (
                    <>
                      {itemRows && itemRows.length > 0 && itemRows[0].itemId ? (
                        itemRows.map((data, index) => {
                          const quantitySelected =
                            itemSelectedRows &&
                            itemSelectedRows.length >= 1 &&
                            itemSelectedRows[0].itemId &&
                            itemSelectedRows.find(
                              (item) => item._id == data._id
                            );
                          data.quantityCount =
                            !isEmpty(quantitySelected) &&
                            quantitySelected.quantityCount
                              ? quantitySelected.quantityCount
                              : data.quantityCount;
                          return (
                            // (
                            <tr key={index} className="table-purchase-row">
                              <td
                                className="table-purchase-data flex"
                                // onClick={() => setExpandable(true)}
                              >
                                <Checkbox
                                  type="checkbox"
                                  name="itemChecked"
                                  height={14}
                                  width={14}
                                  checked={
                                    // data.quantityCount !== 0 ||
                                    // ||
                                    itemSelectedRows.some(
                                      (selected) => selected._id == data._id
                                    )
                                  }
                                  value={data.itemChecked}
                                  onChange={(e) =>
                                    handleItemChange(
                                      e,
                                      "itemChecked",
                                      index,
                                      data
                                    )
                                  }
                                  className="mr-2 text-[#084d7b]"
                                />
                                <p className="mt-1">{data.itemName}</p>
                              </td>
                              <td className="table-purchase-data">
                                {data.itemCode}
                              </td>
                              <td className="table-purchase-data">
                                {data.salesPrice
                                  ? parseFloat(data.salesPrice).toFixed(2)
                                  : // ? parseInt(data.salesPrice).toFixed(2)
                                    ""}
                              </td>

                              <td className="table-purchase-data">
                                {data.purchasePrice}
                              </td>

                              <td className="uppercase font-semibold table-purchase-data">
                                {data.stockQTY}
                              </td>
                              <td className="table-purchase-data">
                                {data.batchDetails &&
                                data.batchDetails.length > 0 ? (
                                  <div className="flex">
                                    <div className="w-[45%] flex justify-between border border-1 text-center rounded-md p-1 cursor-pointer">
                                      <div className="flex">
                                        <p
                                          className="pl-3 pr-3 p-1 rounded-md bg-[#488dff] text-[#ffffff]"
                                          onClick={() => {
                                            data.quantityCount = parseInt(
                                              data.quantityCount - 1
                                            );
                                            let newSelecteds = [];

                                            newSelecteds =
                                              data.quantityCount < 1
                                                ? itemSelectedRows.filter(
                                                    (item) =>
                                                      item._id !== data._id
                                                  )
                                                : data.quantityCount >= 1 &&
                                                  newSelecteds.concat(
                                                    itemSelectedRows,
                                                    data
                                                  );

                                            const itemSelectedFilteredRows =
                                              newSelecteds &&
                                              newSelecteds.length > 0
                                                ? newSelecteds.filter(
                                                    (data) =>
                                                      !isEmpty(data.itemName)
                                                  )
                                                : [];

                                            const itemSelectedArrays =
                                              newSelecteds &&
                                              itemSelectedFilteredRows &&
                                              itemSelectedFilteredRows.length >
                                                0
                                                ? itemSelectedFilteredRows.map(
                                                    (data, index) => {
                                                      const discountedPrice =
                                                        data.quantityCount &&
                                                        data.salesPrice &&
                                                        data.isWithTax === true
                                                          ? parseFloat(
                                                              data.quantityCount *
                                                                data.salesPriceValue
                                                            )
                                                          : !isUndefined(
                                                              data.quantityCount
                                                            ) &&
                                                            data.salesPrice &&
                                                            (data.isWithoutTax ===
                                                              "" ||
                                                              data.isWithoutTax ===
                                                                true)
                                                          ? parseFloat(
                                                              data.quantityCount *
                                                                data.salesPrice
                                                            )
                                                          : isUndefined(
                                                              data.quantityCount
                                                            ) &&
                                                            data.salesPrice !==
                                                              0
                                                          ? data.salesPrice
                                                          : 0;
                                                      const discountPriceValue =
                                                        data.discountPrice !==
                                                        ""
                                                          ? Number(
                                                              data.discountPrice
                                                            )
                                                          : 0;
                                                      const totalPriceData =
                                                        data.discountPrice !==
                                                          "" &&
                                                        data.discountPrice > 0
                                                          ? parseFloat(
                                                              discountedPrice -
                                                                discountPriceValue
                                                            )
                                                          : discountedPrice;
                                                      const taxPercentValues =
                                                        parseFloat(
                                                          data.taxPercentageName
                                                        );
                                                      const taxPercentNameValues =
                                                        parseFloat(
                                                          data.taxPercentageValue
                                                        );
                                                      const taxItemValue =
                                                        data.taxPercentageName
                                                          ? parseFloat(
                                                              totalPriceData *
                                                                taxPercentValues
                                                            )
                                                          : parseFloat(
                                                              totalPriceData *
                                                                taxPercentNameValues
                                                            );
                                                      // const taxItemNameValue =
                                                      //   parseFloat(
                                                      //     totalPriceData *
                                                      //       taxPercentNameValues
                                                      //   );
                                                      const gstInclusion =
                                                        data.taxPercentageValue
                                                          ? Number(100) +
                                                            Number(
                                                              data.taxPercentageValue
                                                            )
                                                          : Number(100) +
                                                            Number(
                                                              data.taxPercentageName
                                                            );

                                                      const taxPriceData =
                                                        data.salesPrice == 0
                                                          ? 0
                                                          : (data &&
                                                              data.taxPercentageName ===
                                                                "Exempted") ||
                                                            (data &&
                                                              data.taxPercentageName ===
                                                                "None")
                                                          ? 0
                                                          : data.taxPercentageName !==
                                                              undefined &&
                                                            (data.isWithoutTax ==
                                                              "" ||
                                                              data.isWithoutTax ==
                                                                true)
                                                          ? parseFloat(
                                                              taxItemValue / 100
                                                            )
                                                          : data.taxPercentageName !==
                                                              undefined &&
                                                            data.isWithTax ==
                                                              true
                                                          ? Number(
                                                              taxItemValue
                                                            ) /
                                                            Number(
                                                              gstInclusion
                                                            ).toFixed(2)
                                                          : 0;
                                                      console.log(
                                                        taxPriceData,
                                                        "taxPriceData"
                                                      );
                                                      const salesPrice =
                                                        data.isWithTax == true
                                                          ? parseFloat(
                                                              data.quantityCount *
                                                                data.salesPriceValue -
                                                                taxPriceData
                                                            )
                                                          : data.isWithoutTax ==
                                                            true
                                                          ? data.salesPrice
                                                          : data.salesPrice;
                                                      console.log(
                                                        salesPrice,
                                                        "salesPrice"
                                                      );
                                                      const totalSetAmountData =
                                                        taxPriceData !==
                                                          undefined &&
                                                        data.isWithoutTax ==
                                                          true
                                                          ? parseFloat(
                                                              totalPriceData +
                                                                taxPriceData
                                                            )
                                                          : data.isWithTax ==
                                                              true &&
                                                            taxPriceData !==
                                                              undefined &&
                                                            data.discountPrice >
                                                              0
                                                          ? Number(
                                                              totalPriceData
                                                            )
                                                          : data.isWithTax ==
                                                              true &&
                                                            taxPriceData !==
                                                              undefined
                                                          ? Number(salesPrice) +
                                                            Number(taxPriceData)
                                                          : totalPriceData;
                                                      const totalPrice =
                                                        totalSetAmountData;

                                                      return {
                                                        index: index + 1,
                                                        itemName: data.itemName,
                                                        itemNameValue:
                                                          data.itemName,
                                                        itemChecked:
                                                          data.quantityCount < 1
                                                            ? false
                                                            : true,
                                                        _id: data._id,
                                                        itemCode: data.itemCode
                                                          ? data.itemCode
                                                          : "--",
                                                        itemDescription:
                                                          data.itemDescription,
                                                        salesPrice:
                                                          data.salesPrice
                                                            ? salesPrice
                                                            : "",
                                                        purchasePrice:
                                                          data.purchasePrice
                                                            ? parseFloat(
                                                                data.purchasePrice
                                                              ).toFixed(2)
                                                            : 0,

                                                        isWithTax:
                                                          data.isWithTax
                                                            ? data.isWithTax
                                                            : "",
                                                        isWithoutTax:
                                                          data.isWithoutTax
                                                            ? data.isWithoutTax
                                                            : "",
                                                        stockQTY: data.noofStock
                                                          ? data.noofStock
                                                          : "--",
                                                        batchDetails:
                                                          data.batchDetails,
                                                        createdAt:
                                                          data.createdAt,
                                                        createdBy:
                                                          data.createdBy,
                                                        customFields:
                                                          data.customFields,
                                                        categoryId:
                                                          data.categoryId,
                                                        categoryName:
                                                          data.categoryName,
                                                        categoryNameValue:
                                                          data.categoryName,
                                                        taxPercentageId:
                                                          data.taxPercentageId !==
                                                          null
                                                            ? data.taxPercentageId
                                                            : "66f68f17cf8942d1531c55f4",
                                                        taxPercentageName:
                                                          data.taxPercentageName !==
                                                          null
                                                            ? data.taxPercentageName
                                                            : "0%",
                                                        taxPercentageValue:
                                                          data.taxPercentageValue !==
                                                          null
                                                            ? data.taxPercentageValue
                                                            : data.taxPercentageName !==
                                                              null
                                                            ? data.taxPercentageName
                                                            : 0,
                                                        serialMeasuringId:
                                                          data.serialMeasuringId,
                                                        serialMeasuringName:
                                                          data.serialMeasuringName,
                                                        image: data.image,
                                                        itemCodeValue:
                                                          data.itemCode,
                                                        salesPriceValue:
                                                          data.salesPriceValue &&
                                                          parseFloat(
                                                            data.salesPriceValue
                                                          ).toFixed(2),
                                                        purchasePriceValue:
                                                          data.purchasePriceValue &&
                                                          parseFloat(
                                                            data.purchasePriceValue
                                                          ).toFixed(2),
                                                        discountPrice:
                                                          !isUndefined(
                                                            data.discountPrice
                                                          )
                                                            ? data.discountPrice
                                                            : 0,
                                                        discountPercentage:
                                                          !isUndefined(
                                                            data.discountPercentage
                                                          )
                                                            ? data.discountPercentage
                                                            : 0,
                                                        taxPercentage:
                                                          data.taxPercentage,
                                                        itemId: data._id,
                                                        taxValue: taxPriceData,
                                                        totalAmount:
                                                          totalPrice &&
                                                          parseFloat(
                                                            totalPrice
                                                          ).toFixed(2),
                                                        quantityCount:
                                                          data.quantityCount
                                                            ? data.quantityCount
                                                            : 1,
                                                        categoryIdValue:
                                                          data.categoryId,
                                                        hsnCode: data.hsnCode,
                                                        descriptionValue:
                                                          data.description,
                                                        isProduct:
                                                          data.isProduct,
                                                        isService:
                                                          data.isService,
                                                        measuringId:
                                                          data.measuringId,
                                                        description:
                                                          data.description,
                                                        serialDetails:
                                                          data.serialDetails,
                                                        updatedAt:
                                                          data.updatedAt,
                                                        status: data.status,
                                                      };
                                                    }
                                                  )
                                                : [];

                                            const filteredData = Object.values(
                                              itemSelectedArrays.reduce(
                                                (acc, item) => {
                                                  if (
                                                    !acc[item._id] ||
                                                    acc[item._id]
                                                      .quantityCount >
                                                      item.quantityCount
                                                  ) {
                                                    acc[item._id] = item;
                                                  }
                                                  return acc;
                                                },
                                                {}
                                              )
                                            );
                                            setItemSelectedRows(filteredData);
                                            setPageRender(!pageRender);
                                          }}
                                        >
                                          <h1 className="text-[15px] purchase-label font-semibold">
                                            -
                                          </h1>
                                        </p>
                                        <h1 className="text-[14px] font-semibold purchase-label pt-1 pr-3 pl-3">
                                          {data.quantityCount !== "" ||
                                          data.quantityCount > 0
                                            ? data.quantityCount
                                            : 0}
                                        </h1>
                                        <p
                                          onClick={() => {
                                            data.quantityCount = parseInt(
                                              data.quantityCount + 1
                                            );

                                            let newSelecteds = [];
                                            if (data.quantityCount >= 1) {
                                              newSelecteds =
                                                data.quantityCount >= 1 &&
                                                newSelecteds.concat(
                                                  itemSelectedRows,
                                                  data
                                                );
                                              const itemSelectedFilteredRows =
                                                newSelecteds &&
                                                newSelecteds.length > 0
                                                  ? newSelecteds.filter(
                                                      (data) =>
                                                        !isEmpty(data.itemName)
                                                    )
                                                  : [];
                                              const itemSelectedArrays =
                                                newSelecteds &&
                                                itemSelectedFilteredRows &&
                                                itemSelectedFilteredRows.length >
                                                  0
                                                  ? itemSelectedFilteredRows.map(
                                                      (data, index) => {
                                                        const discountedPrice =
                                                          data.quantityCount &&
                                                          data.salesPrice &&
                                                          data.isWithTax ===
                                                            true
                                                            ? parseFloat(
                                                                data.quantityCount *
                                                                  data.salesPriceValue
                                                              )
                                                            : !isUndefined(
                                                                data.quantityCount
                                                              ) &&
                                                              data.salesPrice &&
                                                              (data.isWithoutTax ===
                                                                "" ||
                                                                data.isWithoutTax ===
                                                                  true)
                                                            ? parseFloat(
                                                                data.quantityCount *
                                                                  data.salesPrice
                                                              )
                                                            : isUndefined(
                                                                data.quantityCount
                                                              ) &&
                                                              data.salesPrice !==
                                                                0
                                                            ? data.salesPrice
                                                            : 0;
                                                        const discountPriceValue =
                                                          data.discountPrice !==
                                                          ""
                                                            ? Number(
                                                                data.discountPrice
                                                              )
                                                            : 0;
                                                        const totalPriceData =
                                                          data.discountPrice !==
                                                            "" &&
                                                          data.discountPrice > 0
                                                            ? parseFloat(
                                                                discountedPrice -
                                                                  discountPriceValue
                                                              )
                                                            : discountedPrice;
                                                        const taxPercentValues =
                                                          parseFloat(
                                                            data.taxPercentageName
                                                          );
                                                        const taxPercentNameValues =
                                                          parseFloat(
                                                            data.taxPercentageValue
                                                          );
                                                        const taxItemValue =
                                                          data.taxPercentageName
                                                            ? parseFloat(
                                                                totalPriceData *
                                                                  taxPercentValues
                                                              )
                                                            : parseFloat(
                                                                totalPriceData *
                                                                  taxPercentNameValues
                                                              );
                                                        // const taxItemNameValue =
                                                        //   parseFloat(
                                                        //     totalPriceData *
                                                        //       taxPercentNameValues
                                                        //   );
                                                        const gstInclusion =
                                                          data.taxPercentageValue
                                                            ? Number(100) +
                                                              Number(
                                                                data.taxPercentageValue
                                                              )
                                                            : Number(100) +
                                                              Number(
                                                                data.taxPercentageName
                                                              );

                                                        const taxPriceData =
                                                          data.salesPrice == 0
                                                            ? 0
                                                            : (data &&
                                                                data.taxPercentageName ===
                                                                  "Exempted") ||
                                                              (data &&
                                                                data.taxPercentageName ===
                                                                  "None")
                                                            ? 0
                                                            : data.taxPercentageName !==
                                                                undefined &&
                                                              (data.isWithoutTax ==
                                                                "" ||
                                                                data.isWithoutTax ==
                                                                  true)
                                                            ? parseFloat(
                                                                taxItemValue /
                                                                  100
                                                              )
                                                            : data.taxPercentageName !==
                                                                undefined &&
                                                              data.isWithTax ==
                                                                true
                                                            ? Number(
                                                                taxItemValue
                                                              ) /
                                                              Number(
                                                                gstInclusion
                                                              ).toFixed(2)
                                                            : 0;
                                                        console.log(
                                                          taxPriceData,
                                                          "taxPriceData"
                                                        );
                                                        const salesPrice =
                                                          data.isWithTax == true
                                                            ? parseFloat(
                                                                data.quantityCount *
                                                                  data.salesPriceValue -
                                                                  taxPriceData
                                                              )
                                                            : data.isWithoutTax ==
                                                              true
                                                            ? data.salesPrice
                                                            : data.salesPrice;
                                                        console.log(
                                                          salesPrice,
                                                          "salesPrice"
                                                        );
                                                        const totalSetAmountData =
                                                          taxPriceData !==
                                                            undefined &&
                                                          data.isWithoutTax ==
                                                            true
                                                            ? parseFloat(
                                                                totalPriceData +
                                                                  taxPriceData
                                                              )
                                                            : data.isWithTax ==
                                                                true &&
                                                              taxPriceData !==
                                                                undefined &&
                                                              data.discountPrice >
                                                                0
                                                            ? Number(
                                                                totalPriceData
                                                              )
                                                            : data.isWithTax ==
                                                                true &&
                                                              taxPriceData !==
                                                                undefined
                                                            ? Number(
                                                                salesPrice
                                                              ) +
                                                              Number(
                                                                taxPriceData
                                                              )
                                                            : totalPriceData;
                                                        const totalPrice =
                                                          totalSetAmountData;
                                                        return {
                                                          index: index + 1,
                                                          itemName:
                                                            data.itemName,
                                                          itemNameValue:
                                                            data.itemName,
                                                          itemChecked:
                                                            data.quantityCount <
                                                            1
                                                              ? false
                                                              : true,
                                                          _id: data._id,
                                                          itemCode:
                                                            data.itemCode
                                                              ? data.itemCode
                                                              : "--",
                                                          salesPrice:
                                                            data.salesPrice
                                                              ? salesPrice
                                                              : "",
                                                          purchasePrice:
                                                            data.purchasePrice
                                                              ? parseFloat(
                                                                  data.purchasePrice
                                                                ).toFixed(2)
                                                              : 0,

                                                          isWithTax:
                                                            data.isWithTax
                                                              ? data.isWithTax
                                                              : "",
                                                          isWithoutTax:
                                                            data.isWithoutTax
                                                              ? data.isWithoutTax
                                                              : "",
                                                          itemDescription:
                                                            data.itemDescription,
                                                          stockQTY:
                                                            data.noofStock
                                                              ? data.noofStock
                                                              : "--",
                                                          batchDetails:
                                                            data.batchDetails,
                                                          createdAt:
                                                            data.createdAt,
                                                          createdBy:
                                                            data.createdBy,
                                                          customFields:
                                                            data.customFields,
                                                          itemId: data._id,
                                                          categoryId:
                                                            data.categoryId,
                                                          categoryName:
                                                            data.categoryName,
                                                          categoryNameValue:
                                                            data.categoryName,
                                                          taxPercentageId:
                                                            data.taxPercentageId !==
                                                            null
                                                              ? data.taxPercentageId
                                                              : "66f68f17cf8942d1531c55f4",
                                                          taxPercentageName:
                                                            data.taxPercentageName !==
                                                            null
                                                              ? data.taxPercentageName
                                                              : "0%",
                                                          taxPercentageValue:
                                                            data.taxPercentageValue !==
                                                            null
                                                              ? data.taxPercentageValue
                                                              : data.taxPercentageName !==
                                                                null
                                                              ? data.taxPercentageName
                                                              : 0,
                                                          serialMeasuringId:
                                                            data.serialMeasuringId,
                                                          serialMeasuringName:
                                                            data.serialMeasuringName,
                                                          image: data.image,
                                                          itemCodeValue:
                                                            data.itemCode,

                                                          ramId: data.ramId,
                                                          ramName: data.ramName,
                                                          salesPriceValue:
                                                            data.salesPriceValue &&
                                                            parseFloat(
                                                              data.salesPriceValue
                                                            ).toFixed(2),
                                                          purchasePriceValue:
                                                            data.purchasePriceValue &&
                                                            parseFloat(
                                                              data.purchasePriceValue
                                                            ).toFixed(2),
                                                          discountPrice:
                                                            !isUndefined(
                                                              data.discountPrice
                                                            )
                                                              ? data.discountPrice
                                                              : 0,
                                                          discountPercentage:
                                                            !isUndefined(
                                                              data.discountPercentage
                                                            )
                                                              ? data.discountPercentage
                                                              : 0,
                                                          taxPercentage:
                                                            data.taxPercentage,
                                                          taxValue:
                                                            taxPriceData,
                                                          totalAmount:
                                                            totalPrice &&
                                                            parseFloat(
                                                              totalPrice
                                                            ).toFixed(2),
                                                          quantityCount:
                                                            data.quantityCount
                                                              ? data.quantityCount
                                                              : 1,
                                                          categoryIdValue:
                                                            data.categoryId,
                                                          hsnCode: data.hsnCode,
                                                          descriptionValue:
                                                            data.description,
                                                          isProduct:
                                                            data.isProduct,
                                                          isService:
                                                            data.isService,
                                                          measuringId:
                                                            data.measuringId,
                                                          description:
                                                            data.description,
                                                          serialDetails:
                                                            data.serialDetails,
                                                          updatedAt:
                                                            data.updatedAt,
                                                          status: data.status,
                                                        };
                                                      }
                                                    )
                                                  : [];
                                              const filteredData =
                                                Object.values(
                                                  itemSelectedArrays.reduce(
                                                    (acc, item) => {
                                                      if (
                                                        !acc[item._id] ||
                                                        acc[item._id]
                                                          .quantityCount <
                                                          item.quantityCount
                                                      ) {
                                                        acc[item._id] = item;
                                                      }
                                                      return acc;
                                                    },
                                                    {}
                                                  )
                                                );
                                              setItemSelectedRows(filteredData);

                                              setPageRender(!pageRender);
                                            }
                                          }}
                                          className="pl-3 pr-3 p-1 rounded-md bg-[#488dff] text-[#ffffff]"
                                        >
                                          <h1 className="text-[15px] purchase-label font-semibold">
                                            +
                                          </h1>
                                        </p>
                                      </div>
                                    </div>
                                    <div
                                      onClick={() => {
                                        setExpandable(true);
                                        setBatchDetailsArray(data.batchDetails);
                                      }}
                                      className="w-[55%] ml-2 border text-[#1677ff] border-blue-400 text-center  rounded-md pl-8 pr-8 p-2 cursor-pointer"
                                    >
                                      Show Batches{" "}
                                      <DownOutlined className="ml-1" />
                                    </div>
                                  </div>
                                ) : (
                                  <div className="w-[100%] flex justify-between border border-1 text-center rounded-md p-1 cursor-pointer">
                                    <div className="flex">
                                      <p
                                        className="pl-3 pr-3 p-1 rounded-md bg-[#488dff] text-[#ffffff]"
                                        onClick={() => {
                                          if (data.serialDetails.length > 0) {
                                            setSerialModal(true);
                                            setSerialDetailsArray(data);
                                          } else {
                                            data.quantityCount = parseInt(
                                              data.quantityCount - 1
                                            );
                                            let newSelecteds = [];

                                            newSelecteds =
                                              data.quantityCount < 1
                                                ? itemSelectedRows.filter(
                                                    (item) =>
                                                      item._id !== data._id
                                                  )
                                                : data.quantityCount >= 1 &&
                                                  newSelecteds.concat(
                                                    itemSelectedRows,
                                                    data
                                                  );

                                            const itemSelectedFilteredRows =
                                              newSelecteds &&
                                              newSelecteds.length > 0
                                                ? newSelecteds.filter(
                                                    (data) =>
                                                      !isEmpty(data.itemName)
                                                  )
                                                : [];

                                            const itemSelectedArrays =
                                              newSelecteds &&
                                              itemSelectedFilteredRows &&
                                              itemSelectedFilteredRows.length >
                                                0
                                                ? itemSelectedFilteredRows.map(
                                                    (data, index) => {
                                                      const discountedPrice =
                                                        data.quantityCount &&
                                                        data.salesPrice &&
                                                        data.isWithTax === true
                                                          ? parseFloat(
                                                              data.quantityCount *
                                                                data.salesPriceValue
                                                            )
                                                          : !isUndefined(
                                                              data.quantityCount
                                                            ) &&
                                                            data.salesPrice &&
                                                            (data.isWithoutTax ===
                                                              "" ||
                                                              data.isWithoutTax ===
                                                                true)
                                                          ? parseFloat(
                                                              data.quantityCount *
                                                                data.salesPrice
                                                            )
                                                          : isUndefined(
                                                              data.quantityCount
                                                            ) &&
                                                            data.salesPrice !==
                                                              0
                                                          ? data.salesPrice
                                                          : 0;
                                                      const discountPriceValue =
                                                        data.discountPrice !==
                                                        ""
                                                          ? Number(
                                                              data.discountPrice
                                                            )
                                                          : 0;
                                                      const totalPriceData =
                                                        data.discountPrice !==
                                                          "" &&
                                                        data.discountPrice > 0
                                                          ? parseFloat(
                                                              discountedPrice -
                                                                discountPriceValue
                                                            )
                                                          : discountedPrice;
                                                      const taxPercentValues =
                                                        parseFloat(
                                                          data.taxPercentageName
                                                        );
                                                      const taxPercentNameValues =
                                                        parseFloat(
                                                          data.taxPercentageValue
                                                        );
                                                      const taxItemValue =
                                                        data.taxPercentageName
                                                          ? parseFloat(
                                                              totalPriceData *
                                                                taxPercentValues
                                                            )
                                                          : parseFloat(
                                                              totalPriceData *
                                                                taxPercentNameValues
                                                            );
                                                      // const taxItemNameValue =
                                                      //   parseFloat(
                                                      //     totalPriceData *
                                                      //       taxPercentNameValues
                                                      //   );
                                                      const gstInclusion =
                                                        data.taxPercentageValue
                                                          ? Number(100) +
                                                            Number(
                                                              data.taxPercentageValue
                                                            )
                                                          : Number(100) +
                                                            Number(
                                                              data.taxPercentageName
                                                            );

                                                      const taxPriceData =
                                                        data.salesPrice == 0
                                                          ? 0
                                                          : (data &&
                                                              data.taxPercentageName ===
                                                                "Exempted") ||
                                                            (data &&
                                                              data.taxPercentageName ===
                                                                "None")
                                                          ? 0
                                                          : data.taxPercentageName !==
                                                              undefined &&
                                                            (data.isWithoutTax ==
                                                              "" ||
                                                              data.isWithoutTax ==
                                                                true)
                                                          ? parseFloat(
                                                              taxItemValue / 100
                                                            )
                                                          : data.taxPercentageName !==
                                                              undefined &&
                                                            data.isWithTax ==
                                                              true
                                                          ? Number(
                                                              taxItemValue
                                                            ) /
                                                            Number(
                                                              gstInclusion
                                                            ).toFixed(2)
                                                          : 0;
                                                      console.log(
                                                        taxPriceData,
                                                        "taxPriceData"
                                                      );
                                                      const salesPrice =
                                                        data.isWithTax == true
                                                          ? parseFloat(
                                                              data.quantityCount *
                                                                data.salesPriceValue -
                                                                taxPriceData
                                                            )
                                                          : data.isWithoutTax ==
                                                            true
                                                          ? data.salesPrice
                                                          : data.salesPrice;
                                                      console.log(
                                                        salesPrice,
                                                        "salesPrice"
                                                      );
                                                      const totalSetAmountData =
                                                        taxPriceData !==
                                                          undefined &&
                                                        data.isWithoutTax ==
                                                          true
                                                          ? parseFloat(
                                                              totalPriceData +
                                                                taxPriceData
                                                            )
                                                          : data.isWithTax ==
                                                              true &&
                                                            taxPriceData !==
                                                              undefined &&
                                                            data.discountPrice >
                                                              0
                                                          ? Number(
                                                              totalPriceData
                                                            )
                                                          : data.isWithTax ==
                                                              true &&
                                                            taxPriceData !==
                                                              undefined
                                                          ? Number(salesPrice) +
                                                            Number(taxPriceData)
                                                          : totalPriceData;
                                                      const totalPrice =
                                                        totalSetAmountData;

                                                      return {
                                                        index: index + 1,
                                                        itemName: data.itemName,
                                                        itemNameValue:
                                                          data.itemName,
                                                        itemChecked:
                                                          data.quantityCount < 1
                                                            ? false
                                                            : true,
                                                        _id: data._id,
                                                        itemCode: data.itemCode
                                                          ? data.itemCode
                                                          : "--",
                                                        itemDescription:
                                                          data.itemDescription,
                                                        salesPrice:
                                                          data.salesPrice
                                                            ? salesPrice
                                                            : "",
                                                        purchasePrice:
                                                          data.purchasePrice
                                                            ? parseFloat(
                                                                data.purchasePrice
                                                              ).toFixed(2)
                                                            : 0,
                                                        isWithTax:
                                                          data.isWithTax
                                                            ? data.isWithTax
                                                            : "",
                                                        isWithoutTax:
                                                          data.isWithoutTax
                                                            ? data.isWithoutTax
                                                            : "",
                                                        stockQTY: data.noofStock
                                                          ? data.noofStock
                                                          : "--",
                                                        batchDetails:
                                                          data.batchDetails,
                                                        createdAt:
                                                          data.createdAt,
                                                        createdBy:
                                                          data.createdBy,
                                                        customFields:
                                                          data.customFields,
                                                        categoryId:
                                                          data.categoryId,
                                                        categoryName:
                                                          data.categoryName,
                                                        categoryNameValue:
                                                          data.categoryName,
                                                        taxPercentageId:
                                                          data.taxPercentageId !==
                                                          null
                                                            ? data.taxPercentageId
                                                            : "66f68f17cf8942d1531c55f4",
                                                        taxPercentageName:
                                                          data.taxPercentageName !==
                                                          null
                                                            ? data.taxPercentageName
                                                            : "0%",
                                                        taxPercentageValue:
                                                          data.taxPercentageValue,
                                                        serialMeasuringId:
                                                          data.serialMeasuringId,
                                                        serialMeasuringName:
                                                          data.serialMeasuringName,
                                                        image: data.image,
                                                        itemCodeValue:
                                                          data.itemCode,
                                                        salesPriceValue:
                                                          data.salesPriceValue &&
                                                          parseFloat(
                                                            data.salesPriceValue
                                                          ).toFixed(2),
                                                        purchasePriceValue:
                                                          data.purchasePriceValue &&
                                                          parseFloat(
                                                            data.purchasePriceValue
                                                          ).toFixed(2),
                                                        discountPrice:
                                                          !isUndefined(
                                                            data.discountPrice
                                                          )
                                                            ? data.discountPrice
                                                            : 0,
                                                        discountPercentage:
                                                          !isUndefined(
                                                            data.discountPercentage
                                                          )
                                                            ? data.discountPercentage
                                                            : 0,
                                                        taxPercentage:
                                                          data.taxPercentage,
                                                        itemId: data._id,
                                                        taxValue: taxPriceData,
                                                        totalAmount:
                                                          totalPrice &&
                                                          parseFloat(
                                                            totalPrice
                                                          ).toFixed(2),
                                                        quantityCount:
                                                          data.quantityCount
                                                            ? data.quantityCount
                                                            : 1,
                                                        categoryIdValue:
                                                          data.categoryId,
                                                        hsnCode: data.hsnCode,
                                                        descriptionValue:
                                                          data.description,
                                                        isProduct:
                                                          data.isProduct,
                                                        isService:
                                                          data.isService,
                                                        measuringId:
                                                          data.measuringId,
                                                        description:
                                                          data.description,
                                                        serialDetails:
                                                          data.serialDetails,
                                                        updatedAt:
                                                          data.updatedAt,
                                                        status: data.status,
                                                      };
                                                    }
                                                  )
                                                : [];

                                            const filteredData = Object.values(
                                              itemSelectedArrays.reduce(
                                                (acc, item) => {
                                                  if (
                                                    !acc[item._id] ||
                                                    acc[item._id]
                                                      .quantityCount >
                                                      item.quantityCount
                                                  ) {
                                                    acc[item._id] = item;
                                                  }
                                                  return acc;
                                                },
                                                {}
                                              )
                                            );
                                            setItemSelectedRows(filteredData);
                                            setPageRender(!pageRender);
                                          }
                                        }}
                                      >
                                        <h1 className="text-[15px] purchase-label font-semibold">
                                          -
                                        </h1>
                                      </p>
                                      <h1 className="text-[14px] font-semibold purchase-label pt-1 pr-3 pl-3">
                                        {data.quantityCount !== "" ||
                                        data.quantityCount > 0
                                          ? data.quantityCount
                                          : 0}
                                      </h1>
                                      <p
                                        onClick={() => {
                                          if (data.serialDetails.length > 0) {
                                            setSerialModal(true);
                                            setSerialDetailsArray(data);
                                          } else {
                                            data.quantityCount = parseInt(
                                              data.quantityCount + 1
                                            );

                                            let newSelecteds = [];
                                            if (data.quantityCount >= 1) {
                                              newSelecteds =
                                                data.quantityCount >= 1 &&
                                                newSelecteds.concat(
                                                  itemSelectedRows,
                                                  data
                                                );
                                              const itemSelectedFilteredRows =
                                                newSelecteds &&
                                                newSelecteds.length > 0
                                                  ? newSelecteds.filter(
                                                      (data) =>
                                                        !isEmpty(data.itemName)
                                                    )
                                                  : [];
                                              const itemSelectedArrays =
                                                newSelecteds &&
                                                itemSelectedFilteredRows &&
                                                itemSelectedFilteredRows.length >
                                                  0
                                                  ? itemSelectedFilteredRows.map(
                                                      (data, index) => {
                                                        const discountedPrice =
                                                          data.quantityCount &&
                                                          data.salesPrice &&
                                                          data.isWithTax ===
                                                            true
                                                            ? parseFloat(
                                                                data.quantityCount *
                                                                  data.salesPriceValue
                                                              )
                                                            : !isUndefined(
                                                                data.quantityCount
                                                              ) &&
                                                              data.salesPrice &&
                                                              (data.isWithoutTax ===
                                                                "" ||
                                                                data.isWithoutTax ===
                                                                  true)
                                                            ? parseFloat(
                                                                data.quantityCount *
                                                                  data.salesPrice
                                                              )
                                                            : isUndefined(
                                                                data.quantityCount
                                                              ) &&
                                                              data.salesPrice !==
                                                                0
                                                            ? data.salesPrice
                                                            : 0;
                                                        const discountPriceValue =
                                                          data.discountPrice !==
                                                          ""
                                                            ? Number(
                                                                data.discountPrice
                                                              )
                                                            : 0;
                                                        const totalPriceData =
                                                          data.discountPrice !==
                                                            "" &&
                                                          data.discountPrice > 0
                                                            ? parseFloat(
                                                                discountedPrice -
                                                                  discountPriceValue
                                                              )
                                                            : discountedPrice;
                                                        const taxPercentValues =
                                                          parseFloat(
                                                            data.taxPercentageName
                                                          );
                                                        const taxPercentNameValues =
                                                          parseFloat(
                                                            data.taxPercentageValue
                                                          );
                                                        const taxItemValue =
                                                          data.taxPercentageName
                                                            ? parseFloat(
                                                                totalPriceData *
                                                                  taxPercentValues
                                                              )
                                                            : parseFloat(
                                                                totalPriceData *
                                                                  taxPercentNameValues
                                                              );
                                                        // const taxItemNameValue =
                                                        //   parseFloat(
                                                        //     totalPriceData *
                                                        //       taxPercentNameValues
                                                        //   );
                                                        const gstInclusion =
                                                          data.taxPercentageValue
                                                            ? Number(100) +
                                                              Number(
                                                                data.taxPercentageValue
                                                              )
                                                            : Number(100) +
                                                              Number(
                                                                data.taxPercentageName
                                                              );

                                                        const taxPriceData =
                                                          data.salesPrice == 0
                                                            ? 0
                                                            : (data &&
                                                                data.taxPercentageName ===
                                                                  "Exempted") ||
                                                              (data &&
                                                                data.taxPercentageName ===
                                                                  "None")
                                                            ? 0
                                                            : data.taxPercentageName !==
                                                                undefined &&
                                                              (data.isWithoutTax ==
                                                                "" ||
                                                                data.isWithoutTax ==
                                                                  true)
                                                            ? parseFloat(
                                                                taxItemValue /
                                                                  100
                                                              )
                                                            : data.taxPercentageName !==
                                                                undefined &&
                                                              data.isWithTax ==
                                                                true
                                                            ? Number(
                                                                taxItemValue
                                                              ) /
                                                              Number(
                                                                gstInclusion
                                                              ).toFixed(2)
                                                            : 0;
                                                        console.log(
                                                          taxPriceData,
                                                          "taxPriceData"
                                                        );
                                                        const salesPrice =
                                                          data.isWithTax == true
                                                            ? parseFloat(
                                                                data.quantityCount *
                                                                  data.salesPriceValue -
                                                                  taxPriceData
                                                              )
                                                            : data.isWithoutTax ==
                                                              true
                                                            ? data.salesPrice
                                                            : data.salesPrice;
                                                        console.log(
                                                          salesPrice,
                                                          "salesPrice"
                                                        );
                                                        const totalSetAmountData =
                                                          taxPriceData !==
                                                            undefined &&
                                                          data.isWithoutTax ==
                                                            true
                                                            ? parseFloat(
                                                                totalPriceData +
                                                                  taxPriceData
                                                              )
                                                            : data.isWithTax ==
                                                                true &&
                                                              taxPriceData !==
                                                                undefined &&
                                                              data.discountPrice >
                                                                0
                                                            ? Number(
                                                                totalPriceData
                                                              )
                                                            : data.isWithTax ==
                                                                true &&
                                                              taxPriceData !==
                                                                undefined
                                                            ? Number(
                                                                salesPrice
                                                              ) +
                                                              Number(
                                                                taxPriceData
                                                              )
                                                            : totalPriceData;
                                                        const totalPrice =
                                                          totalSetAmountData;
                                                        return {
                                                          index: index + 1,
                                                          itemName:
                                                            data.itemName,
                                                          itemNameValue:
                                                            data.itemName,
                                                          itemDescription:
                                                            data.itemDescription,
                                                          itemChecked:
                                                            data.quantityCount <
                                                            1
                                                              ? false
                                                              : true,
                                                          _id: data._id,
                                                          itemCode:
                                                            data.itemCode
                                                              ? data.itemCode
                                                              : "--",
                                                          salesPrice:
                                                            data.salesPrice
                                                              ? salesPrice
                                                              : "",
                                                          purchasePrice:
                                                            data.purchasePrice
                                                              ? parseFloat(
                                                                  data.purchasePrice
                                                                ).toFixed(2)
                                                              : 0,
                                                          purchasePriceValue:
                                                            data.purchasePriceValue
                                                              ? parseFloat(
                                                                  data.purchasePriceValue
                                                                ).toFixed(2)
                                                              : "",
                                                          isWithTax:
                                                            data.isWithTax
                                                              ? data.isWithTax
                                                              : "",
                                                          isWithoutTax:
                                                            data.isWithoutTax
                                                              ? data.isWithoutTax
                                                              : "",
                                                          stockQTY:
                                                            data.noofStock
                                                              ? data.noofStock
                                                              : "--",
                                                          batchDetails:
                                                            data.batchDetails,
                                                          createdAt:
                                                            data.createdAt,
                                                          createdBy:
                                                            data.createdBy,
                                                          customFields:
                                                            data.customFields,
                                                          itemId: data._id,
                                                          categoryId:
                                                            data.categoryId,
                                                          categoryName:
                                                            data.categoryName,
                                                          categoryNameValue:
                                                            data.categoryName,
                                                          taxPercentageId:
                                                            data.taxPercentageId !==
                                                            null
                                                              ? data.taxPercentageId
                                                              : "66f68f17cf8942d1531c55f4",
                                                          taxPercentageName:
                                                            data.taxPercentageName !==
                                                            null
                                                              ? data.taxPercentageName
                                                              : "0%",
                                                          taxPercentageValue:
                                                            data.taxPercentageValue,
                                                          serialMeasuringId:
                                                            data.serialMeasuringId,
                                                          serialMeasuringName:
                                                            data.serialMeasuringName,
                                                          image: data.image,
                                                          itemCodeValue:
                                                            data.itemCode,

                                                          ramId: data.ramId,
                                                          ramName: data.ramName,
                                                          salesPriceValue:
                                                            data.salesPriceValue &&
                                                            parseFloat(
                                                              data.salesPriceValue
                                                            ).toFixed(2),
                                                          discountPrice:
                                                            !isUndefined(
                                                              data.discountPrice
                                                            )
                                                              ? data.discountPrice
                                                              : 0,
                                                          discountPercentage:
                                                            !isUndefined(
                                                              data.discountPercentage
                                                            )
                                                              ? data.discountPercentage
                                                              : 0,
                                                          taxPercentage:
                                                            data.taxPercentage,
                                                          taxValue:
                                                            taxPriceData,
                                                          totalAmount:
                                                            totalPrice &&
                                                            parseFloat(
                                                              totalPrice
                                                            ).toFixed(2),
                                                          quantityCount:
                                                            data.quantityCount
                                                              ? data.quantityCount
                                                              : 1,
                                                          categoryIdValue:
                                                            data.categoryId,
                                                          hsnCode: data.hsnCode,
                                                          descriptionValue:
                                                            data.description,
                                                          isProduct:
                                                            data.isProduct,
                                                          isService:
                                                            data.isService,
                                                          measuringId:
                                                            data.measuringId,
                                                          description:
                                                            data.description,
                                                          serialDetails:
                                                            data.serialDetails,
                                                          updatedAt:
                                                            data.updatedAt,
                                                          status: data.status,
                                                        };
                                                      }
                                                    )
                                                  : [];
                                              const filteredData =
                                                Object.values(
                                                  itemSelectedArrays.reduce(
                                                    (acc, item) => {
                                                      if (
                                                        !acc[item._id] ||
                                                        acc[item._id]
                                                          .quantityCount <
                                                          item.quantityCount
                                                      ) {
                                                        acc[item._id] = item;
                                                      }
                                                      return acc;
                                                    },
                                                    {}
                                                  )
                                                );
                                              setItemSelectedRows(filteredData);

                                              setPageRender(!pageRender);
                                            }
                                          }
                                        }}
                                        className="pl-3 pr-3 p-1 rounded-md bg-[#488dff] text-[#ffffff]"
                                      >
                                        <h1 className="text-[15px] purchase-label font-semibold">
                                          +
                                        </h1>
                                      </p>
                                    </div>

                                    {/* <div
                                                                 onClick={() => {
                                                                   if (data.itemName === "Country Eggs") {
                                                                     setQuantityCount(true);
                                                                   } else {
                                                                     setQuantityShow(true);
                                                                   }
                                                                 }}
                                                                 className="w-[100%] border-none bg-[#daedf3] text-[#1677ff]  text-center  rounded-md pl-8 pr-8 p-2 cursor-pointer"
                                                               >
                                                                 <PlusOutlined className="mr-1" /> Add
                                                               </div> */}
                                  </div>
                                )}
                              </td>
                            </tr>
                            // ),
                            // (
                            //   <>
                            //     {expandable === true ? (
                            //       <tr key={0}>
                            //         <td colSpan={7} className="text-center">
                            //           No Data Found
                            //         </td>
                            //       </tr>
                            //     ) : (
                            //       ""
                            //     )}
                            //   </>
                            // )
                          );
                        })
                      ) : (
                        <tr className="text-center" key={0}>
                          <td colSpan={7}>No data found</td>
                        </tr>
                      )}
                    </>
                  )}
                </tbody>
              </table>
            </Col>
          </Row>
        </Col>

        <Divider
          style={{
            width: "104.5%",
            marginLeft: "-24px",
          }}
        />
      </Modal>
      <Modal
        open={serialModal}
        title=""
        onOk={() => setSerialModal(false)}
        closeIcon
        maskClosable={false}
        cancelText={"Close"}
        okText={"Save"}
        width={"800px"}
        onCancel={() => setSerialModal(false)}
        footer={(_, { OkBtn, CancelBtn }) => (
          <>
            <CancelBtn />
            <OkBtn />
          </>
        )}
      >
        <Col span={24}>
          <div className="font-label font-semibold text-[16px]">
            <h1>Serial Details</h1>
          </div>
        </Col>
        <Divider
          style={{
            borderWidth: "0.2px",
            width: "106.5%",
            marginLeft: "-24px",
            marginTop: "6px",
          }}
        />
        <Col
          md={24}
          xl={24}
          xxl={24}
          lg={24}
          sm={24}
          xs={24}
          className="border border-b-1 border-t-0 border-x-0 pb-4"
        >
          <Row>
            <Col
              md={12}
              xl={12}
              xxl={12}
              lg={12}
              sm={24}
              xs={24}
              className="pr-3"
            >
              <Typography className="input-label text-[14px]">
                Item Name
              </Typography>
              <h1 className="font-label text-[14px]">
                {serialDetailsArray && serialDetailsArray.itemName
                  ? serialDetailsArray.itemName
                  : ""}
              </h1>
            </Col>
            <Col
              md={12}
              xl={12}
              xxl={12}
              lg={12}
              sm={24}
              xs={24}
              className="pr-3"
            >
              <Typography className="input-label text-[14px]">
                Sales Price
              </Typography>
              <h1 className="font-label text-[14px]">
                {serialDetailsArray && serialDetailsArray.salesPrice
                  ? serialDetailsArray.salesPrice
                  : ""}
              </h1>
            </Col>
          </Row>
        </Col>
        <Col span={24}>
          <Row className="mb-8 mt-[40px]">
            <table className="table-sales-batch-serial border-1 table-responsive">
              <thead>
                <tr>
                  <th className="font-semibold text-[14px] table-sales-batch-head uppercase text-[12px] font-medium">
                    Select Serial No
                  </th>
                </tr>
              </thead>
              <tbody>
                {selectedSerialArray !== undefined &&
                selectedSerialArray.serialDetails &&
                selectedSerialArray.serialDetails.length > 0 ? (
                  selectedSerialArray.serialDetails
                    .filter(
                      (serialDetail) =>
                        serialDetail &&
                        serialDetail.serialStatus == "sold" &&
                        serialDetail.serialNo !== ""
                    )
                    .map((data, index) => {
                      return (
                        <tr key={index} className="table-purchase-row">
                          <td className="table-sales-batch-data">
                            <div className="flex justify-between">
                              {data.serialNo}
                              <Checkbox
                                key={data._id}
                                // value={data.isChecked}
                                checked={data.isChecked}
                                onChange={() =>
                                  handleSerialCheckboxChange(
                                    serialDetailsArray.index,
                                    index
                                  )
                                }
                                // onChange={() =>
                                //     handleSerialCheckboxChange(
                                //       // e.target.checked,
                                //       serialDetailsArray.index,
                                //       index
                                //     )
                                //   }
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    })
                ) : (
                  <tr className="text-center" key={0}>
                    <td colSpan={7}>No data found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </Row>
        </Col>

        <Divider
          style={{
            borderWidth: "0.2px",
            marginTop: "-6px",
            width: "106.5%",
            marginLeft: "-24px",
          }}
        />
      </Modal>

      {/* New category modal */}
      <Modal
        open={itemCategoryModal}
        title={"Create Category"}
        onOk={() => {
          createCategory();
        }}
        closeIcon
        maskClosable={false}
        okText={"Save"}
        okButtonProps={{
          disabled: isCategoryButtonDisabled ? true : false,
        }}
        width={450}
        onCancel={() => setItemCategoryModal(false)}
        footer={(_, { OkBtn, CancelBtn }) => (
          <>
            <CancelBtn />
            <OkBtn />
          </>
        )}
      >
        <Divider
          style={{
            borderWidth: "0.2px",
            marginTop: "1px",
            width: "112%",
            marginLeft: "-24px",
          }}
        />
        <Col span={24} className="mt-[-5px]">
          <Typography
            className="uppercase mb-1"
            style={{
              fontFamily: "Poppins",
              fontSize: "12px",
            }}
          >
            Category Name
          </Typography>
          <Input
            name="categoryName"
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            placeholder="Enter Category Name"
            className="p-2"
          />
          <p className="text-start text-[red] mt-2 mb-3">
            {categoryValidations && isEmpty(categoryName)
              ? "The category name field is required"
              : ""}
            {/* {simpleValidator.current.message(
                      "categoryName",
                      categoryName,
                      "required"
                    )} */}
          </p>
        </Col>
        {categoryAdditionalFields ? (
          <>
            {" "}
            <Col span={24} className="flex justify-end">
              <div
                style={{
                  fontFamily: "Poppins",
                }}
                onClick={() => setCategoryAdditionalFields(false)}
                className="cursor-pointer text-[#d54041] text-[13px]"
              >
                Remove
              </div>
            </Col>
            <Col span={24}>
              <Typography
                className="uppercase mb-1"
                style={{
                  fontFamily: "Poppins",
                  fontSize: "12px",
                }}
              >
                Short Code
              </Typography>
              <Input
                name="shortCode"
                value={shortCode}
                onChange={(e) => setShortCode(e.target.value)}
                placeholder="Enter Short Code"
                className="p-2"
              />
            </Col>
            <Col span={24} className="mb-[50px] mt-2">
              <Typography
                className="uppercase mb-1"
                style={{
                  fontFamily: "Poppins",
                  fontSize: "12px",
                }}
              >
                Description
              </Typography>
              <Input.TextArea
                name="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter Description"
                className="p-3"
              />
            </Col>
          </>
        ) : (
          <div
            style={{
              fontFamily: "Poppins",
            }}
            onClick={() => setCategoryAdditionalFields(true)}
            className="cursor-pointer flex text-[#4096ff] mt-2 text-[13px] mb-4"
          >
            <PlusOutlined className="mr-2" /> Additonal Fields
          </div>
        )}
      </Modal>
      <CreateItems
        modalOpen={createItemModal}
        modalClose={handleClose}
        itemCreated={handleItemCreate}
      />
      <Modal
        open={expandable}
        title=""
        onOk={() => setExpandable(false)}
        closeIcon
        maskClosable={false}
        cancelText={"Close"}
        // okText={"Save"}
        width={"800px"}
        onCancel={() => setExpandable(false)}
        footer={(_, { OkBtn, CancelBtn }) => (
          <>
            <CancelBtn />
            {/* <OkBtn /> */}
          </>
        )}
      >
        <Col span={24}>
          <div className="font-label font-semibold text-[16px]">
            <h1>Batches</h1>
          </div>
        </Col>
        <Divider
          style={{
            borderWidth: "0.2px",
            width: "106.5%",
            marginLeft: "-24px",
            marginTop: "6px",
          }}
        />
        <Col span={24}>
          <Row className="mb-4 mt-[-3px]">
            <table className="table-sales-batch-serial border-1 table-responsive">
              <thead>
                <tr>
                  <th className="table-sales-batch-head uppercase text-[12px] font-medium">
                    Batch No
                  </th>
                  <th className="table-sales-batch-head uppercase text-[12px] font-medium">
                    Measuring Unit
                  </th>
                  <th className="table-sales-batch-head uppercase text-[12px] font-medium">
                    Opening Stocks
                  </th>
                  <th className="table-sales-batch-head uppercase text-[12px] font-medium">
                    As Of Date
                  </th>
                  <th className="table-sales-batch-head uppercase text-[12px] font-medium">
                    Expiry Date
                  </th>
                  <th className="table-sales-batch-head uppercase text-[12px] font-medium">
                    Mfg Date
                  </th>
                </tr>
              </thead>
              <tbody>
                {batchDetailsArray && batchDetailsArray.length > 0 ? (
                  batchDetailsArray.map((data, index) => {
                    return (
                      <tr key={index} className="table-purchase-row">
                        <td className="table-sales-batch-data">
                          {data.batchNo}
                        </td>
                        <td className="table-sales-batch-data">
                          {data.batchMeasuringUnitName}
                        </td>
                        <td className="table-sales-batch-data">
                          {data.batchOpeningStock}
                        </td>
                        <td className="table-sales-batch-data">
                          {data.batchasofDate
                            ? moment(data.batchasofDate).format("DD-MM-YYYY")
                            : ""}
                        </td>
                        <td className="table-sales-batch-data">
                          {data.batchExpDate
                            ? moment(data.batchExpDate).format("DD-MM-YYYY")
                            : ""}
                        </td>
                        <td className="table-sales-batch-data">
                          {data.batchMfgDate
                            ? moment(data.batchMfgDate).format("DD-MM-YYYY")
                            : ""}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr className="text-center" key={0}>
                    <td colSpan={7}>No data found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </Row>
        </Col>

        <Divider
          style={{
            borderWidth: "0.2px",
            marginTop: "-6px",
            width: "106.5%",
            marginLeft: "-24px",
          }}
        />
      </Modal>
      <Modal
        open={linkedModal}
        onOk={() => {
          setLinkedModal(false);
          setLinkInvoices([]);
          setSelectedInvoices("");
          setPartyModal(true);
          setPartyMode("Add");
          dispatch(loadParties(salesReturnList));
        }}
        closeIcon
        maskClosable={false}
        okText={`Yes, Proceed`}
        cancelText={"Cancel"}
        okType="danger"
        // okButtonProps={{
        //   disabled: isButtonDisabled ? true : false,
        // }}
        onCancel={() => setLinkedModal(false)}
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
            Are you sure you want to continue?
          </h1>
          <p className="font-label text-center text-[12px] mt-1">
            Changing the party will clear all linked items from this invoice
          </p>
        </div>
      </Modal>
      {/* <Prompt
        when={!isEmpty(poNo) || !isEmpty(totalSectionData)}
        message="Are you sure you want to leave?"
      /> */}
      <ToastContainer
        position="top-right"
        autoClose={3000}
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

CreateSalesReturn.propTypes = {
  onSignin: PropTypes.any,
  location: PropTypes.any,
  recordsMetaData: PropTypes.any,
};

export default CreateSalesReturn;
