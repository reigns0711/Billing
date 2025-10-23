/* eslint eqeqeq: "off" */
import React, { useEffect, useRef, useState } from "react";
import {
  Button,
  Col,
  Divider,
  Input,
  Row,
  Select,
  Modal,
  Upload,
  Tooltip,
  Image,
  Typography,
  Switch,
  Radio,
  message,
} from "antd";
import {
  SearchOutlined,
  PlusOutlined,
  DeleteOutlined,
  BarsOutlined,
  PercentageOutlined,
  CloseOutlined,
  CloudUploadOutlined,
  // InfoCircleOutlined,
  DatabaseFilled,
  EyeFilled,
  EyeInvisibleFilled,
  EditOutlined,
  // TruckFilled,
} from "@ant-design/icons";
import PropTypes from "prop-types";
import { BiCalendar, BiQrScan } from "react-icons/bi";
import moment from "moment/moment";
// import { Prompt } from "react-router";
import { isEmpty } from "lodash";
import SimpleReactValidator from "simple-react-validator";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import useBeforeUnload from "../../components/Prompting";
import customModalLogo from "../../assets/images/custom-field-banner.webp";
import customFieldsLogo from "../../assets/images/item_custom_fields.svg";
import {
  createCategoryList,
  // createCategoryList,
  // createItemList,
  loadCategory,
  loadItems,
  loadItemsRecordsMetaData,
  // updateItemList,
} from "../../store/items/actions";
import DatePicker from "react-datepicker";
import PlayButton from "../../assets/images/play-button.png";
import "./index.css";
import { itemList } from "./data";
import api from "../../helpers";
import useMedia from "use-media-antd-query";
const { Dragger } = Upload;

const CreateItems = (props) => {
  //Custom Fields State values
  const dispatch = useDispatch();
  const media = useMedia();
  //validations
  const simpleValidator = useRef(new SimpleReactValidator());
  const [, forceUpdate] = useState();

  //organisation id from login response
  const userName = localStorage.getItem("authData");

  const userNameDetails = JSON.parse(userName);

  const userInfoDetails =
    !isEmpty(userNameDetails) &&
    userNameDetails.user &&
    userNameDetails.user.organizations.length > 0
      ? userNameDetails.user.organizations[0].organizationId
      : "";

  const profileName =
    props.location && props.location.state
      ? props.location.state.user.organizations[0].organizationId
      : "";

  const updatedData = props && props.data && props.data ? props.data : "";
  const organizationId = !isEmpty(userInfoDetails)
    ? userInfoDetails
    : profileName;
  const itemListId = { organizationId: organizationId };

  const [menuSelected, setMenuSelected] = useState("Basic Details");
  const [itemType, setItemType] = useState("Product");

  //Custom Fields State values
  const [customFields, setCustomFields] = useState(false);
  const [itemSettings, setItemSettings] = useState(false);
  const [pageRender, setPageRender] = useState(false);
  const [invoiceShow, setInvoiceShow] = useState(false);
  const [stockValue, setStockValue] = useState([]);
  const [itemBatching, setItemBatching] = useState("");
  const [beforeExpiry, setBeforeExpiry] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [validity, setValidity] = useState([]);
  const [serialNumberFields, setSerialNumberFields] = useState("");
  const [createItemModal, setCreateItemModal] = useState(false);

  const handleOk = () => {
    setCustomFields(false);
  };
  const handleCancel = () => {
    setCustomFields(false);
  };

  //api loader
  useEffect(() => {
    dispatch(loadCategory(itemListId));
    // if (props.routeName === "PurchaseOrders") {
    dispatch(loadItemsRecordsMetaData());
    // }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  //Reducer state
  const { category_list = [], recordsMetaData = {} } = useSelector(
    (state) => state.Items
  );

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

  //Select Categories
  const [itemCategory, setItemCategory] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [description, setDescription] = useState("");
  const [shortCode, setShortCode] = useState("");
  const [categoryValidations, setCategoryValidations] = useState(false);
  const [itemCategoryModal, setItemCategoryModal] = useState(false);
  const [categoryAdditionalFields, setCategoryAdditionalFields] = useState("");

  //CategoryModal
  const [addCategoryModal, setAddCategoryModal] = useState(false);
  const [deleteCategory, setDeleteCategory] = useState(false);
  const [newItemMode, setNewItemMode] = useState("");
  const [isDeleteButtonDisabled, setIsDeleteButtonDisabled] = useState(false);

  //Item creations State values

  const [itemDetailsData, setItemDetailsData] = useState({
    _id: "",
    batchId: "",
    itemName: "",
    measuringId: "",
    salesPrice: "",
    pricingPurchase: "",
    batchingOpeningStocks: "",
    openingStocks: "",
    batchNo: "",
    itemCode: "",
    hsnCode: "",
    conversionsRate: "",
    lowStockQuantity: "",
    description: "",
    sacCode: "",
    serviceCode: "",
    serviceDescription: "",
  });

  const handleItemChange = (e) => {
    const { name, value } = e.target;

    const validationRules = {
      salesPrice: /^[0-9]*$/,
      pricingPurchase: /^[0-9]*$/,
    };
    if (validationRules[name]) {
      if (validationRules[name].test(value) || value === "") {
        setItemDetailsData({
          ...itemDetailsData,
          [name]: value,
        });
      }
    } else {
      setItemDetailsData({
        ...itemDetailsData,
        [name]: value,
      });
    }
  };

  const [salesPriceMode, setSalesPriceMode] = useState([]);
  const [purchasePriceMode, setPurchasePriceMode] = useState([]);
  const [measuringUnit, setMeasuringUnit] = useState([]);
  const [secondaryMeasuringUnit, setSecondaryMeasuringUnit] = useState([]);
  const [batchingMeasuringUnit, setBatchingMeasuringUnit] = useState([]);
  const [serialMeasuringUnit, setSerialMeasuringUnit] = useState([]);
  const [showOnlineStore, setShowOnlineStore] = useState(false);

  const [batching, setBatching] = useState("");
  // const [gstType, setGstType] = useState([]);
  const [gstRate, setGstRate] = useState([]);
  const [serialisation, setSerialisation] = useState("");

  const today = moment().format("YYYY-MM-DD");
  //Stock details input
  const [asOfDate, setAsOfDate] = useState("");
  const [batchingAsOfDate, setBatchingAsOfDate] = useState("");
  const [batchingExpiryDate, setBatchingExpiryDate] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [mfgDate, setMfgDate] = useState("");
  const [alternativeUnit, setAlternativeUnit] = useState(false);
  const [lowStock, setLowStock] = useState(false);

  const [fileList, setFileList] = useState([]);
  const onChange = ({ fileList: newFileList }) => {
    setFileList(newFileList);
    console.log(expiryDate, "expiryDate");
  };

  const draggerProps = {
    name: "file",
    multiple: true,
    action: "https://660d2bd96ddfa2943b33731c.mockapi.io/api/upload",
    onChange(info) {
      const { status } = info.file;
      // if (status !== "uploading") {
      // }
      if (status === "done") {
        message.success(`${info.file.name} file uploaded successfully.`);
      }
    },
    onDrop(e) {},
  };

  //Serialisation
  const [serialOpenStock, setSerialOpenStock] = useState("");
  const [serialData, setSerialData] = useState([
    {
      serialNo: "",
      date: moment().format("Do MMM YYYY"),
      formattedDate: moment().format("YYYY-MM-DD"),
      _id: "",
    },
  ]);

  const addSerialData = () => {
    setSerialData([
      ...serialData,
      {
        serialNo: "",
        date: moment().format("Do MMM YYYY"),
        formattedDate: moment().format("YYYY-MM-DD"),
        _id: "",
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

  const [customFieldsData, setCustomFieldsData] = useState([
    {
      fieldName: "",
    },
  ]);

  const addCustomFields = () => {
    setCustomFieldsData([
      ...customFieldsData,
      {
        fieldName: "",
      },
    ]);
    // setCustomFieldsAdd(true);
    setPageRender(!pageRender);
  };

  const removeCustomFields = (index) => {
    const array = customFieldsData;
    if (index !== 0) {
      if (index > -1) {
        array.splice(index, 1);
      }
    }
    setPageRender(!pageRender);
  };

  const handleCustomFieldsChange = (e, name, index) => {
    var fieldList = customFieldsData;
    if (name === "fieldName") {
      fieldList[index][name] = e.target.value;
      setCustomFieldsData(fieldList);
      setPageRender(!pageRender);
    }
  };

  useEffect(() => {
    setStockValue({
      value: "Purchase Price",
      label: "Purchase Price",
    });
    setSerialNumberFields("IMEI/Serial No");
    setSalesPriceMode({
      label: "Without Tax",
      value: "Without Tax",
    });
    setPurchasePriceMode({
      label: "Without Tax",
      value: "Without Tax",
    });
    if (props.modalOpen) {
      setCreateItemModal(true);
    }
    if (props.mode !== "Update") {
      setItemDetailsData({
        _id: "",
        itemName: "",
        salesPrice: "",
        pricingPurchase: "",
        openingStocks: "",
        batchNo: "",
        itemCode: "",
        hsnCode: "",
        conversionsRate: "",
        lowStockQuantity: "",
        description: "",
        batchingOpeningStocks: "",
        sacCode: "",
        serviceCode: "",
        serviceDescription: "",
      });
      setItemCategory([]);
      // setBrandList([]);
      setCategoryName("");
      setDescription("");
      setShortCode("");
      setSerialOpenStock("");
      setSerialMeasuringUnit([]);
      setSerialData([
        {
          serialNo: "",
          date: moment().format("Do MMM YYYY"),
          formattedDate: moment().format("YYYY-MM-DD"),
          _id: "",
        },
      ]);
      // setSalesPriceMode([]);
      setMeasuringUnit([]);
      setSecondaryMeasuringUnit([]);
      setBatchingMeasuringUnit([]);
      setBatchingAsOfDate(today);
      setBatchingExpiryDate("");
      setMfgDate("");
      setBatchingMeasuringUnit([]);

      setMenuSelected("Basic Details");
      const itemTypes =
        !isEmpty(updatedData) &&
        updatedData !== undefined &&
        updatedData.isProduct === true
          ? "Product"
          : !isEmpty(updatedData) &&
            updatedData !== undefined &&
            updatedData.isService === true
          ? "Service"
          : "Product";
      setItemType(itemTypes);
      setBatching("");
      setGstRate([]);
      setSerialisation("");

      //Stock details input
      setAsOfDate(today);
      setExpiryDate("");
      // setMfgDate("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props]);

  //create item objects
  const itemListData = {
    organizationId: organizationId,
    categoryId: itemCategory && itemCategory.value ? itemCategory.value : "",
    categoryName: itemCategory && itemCategory.label ? itemCategory.label : "",
    itemName: itemDetailsData.itemName,
    salesPrice: itemDetailsData.salesPrice,
    purchasePrice: itemDetailsData.pricingPurchase,
    isProduct: itemType == "Product" ? true : false,
    isService: itemType == "Service" ? true : false,
    withTax:
      salesPriceMode && salesPriceMode.value === "With Tax" ? true : "false",
    purchaseWithTax:
      purchasePriceMode && purchasePriceMode.value === "With Tax"
        ? true
        : "false",
    // gstTypeId: gstType,
    gstPercentageId: !isEmpty(gstRate) && gstRate.value ? gstRate.value : "",
    measuringId:
      !isEmpty(measuringUnit) || (measuringUnit && measuringUnit.length > 0)
        ? measuringUnit
        : "",
    secondarymeasuringId:
      !isEmpty(secondaryMeasuringUnit) ||
      (secondaryMeasuringUnit && secondaryMeasuringUnit.length > 0)
        ? secondaryMeasuringUnit
        : "",
    itemCode: itemDetailsData.itemCode,
    HSNCode:
      itemType === "Service"
        ? itemDetailsData.sacCode
        : itemDetailsData.hsnCode,
    conversionRate: itemDetailsData.conversionsRate,
    openingStock: parseFloat(itemDetailsData.openingStocks),
    AsofDate: asOfDate,
    description:
      itemType === "Service" && itemDetailsData.serviceDescription !== ""
        ? itemDetailsData.serviceDescription
        : itemDetailsData.description,
    image: fileList.length > 0 ? fileList : "",
    createdBy: !isEmpty(userNameDetails) ? userNameDetails.user._id : "",
    customFields:
      customFieldsData.length > 0 && !isEmpty(customFieldsData[0].fieldName)
        ? customFieldsData.map((data) => {
            return {
              name: data.fieldName,
              descriptionoramount: "200",
            };
          })
        : [],
    //    serial is enable
    serialMeasuringId:
      !isEmpty(measuringUnit) || (measuringUnit && measuringUnit.length > 0)
        ? measuringUnit
        : "",
    serviceCode:
      itemType === "Service" && itemDetailsData.serviceCode
        ? itemDetailsData.serviceCode
        : "",
    // serviceDescription:
    //   itemType === "Service" && itemDetailsData.serviceDescription
    //     ? itemDetailsData.serviceDescription
    //     : "",
    serialOpeningStock:
      serialisation === true ? parseFloat(serialOpenStock) : "",
    serialDetails:
      serialisation === true &&
      serialData.length > 0 &&
      !isEmpty(serialData[0].serialNo)
        ? serialData.map((data) => {
            return {
              serialNo: data.serialNo,
              dateCreated: data.formattedDate,
            };
          })
        : [],
    batchDetails:
      batching === true
        ? [
            {
              batchNo: itemDetailsData.batchNo,
              batchMeasuringUnitId: batchingMeasuringUnit
                ? batchingMeasuringUnit.value
                : "",
              batchasofDate: batchingAsOfDate
                ? moment(batchingAsOfDate).format("YYYY-MM-DD")
                : "",
              batchMfgDate: mfgDate ? moment(mfgDate).format("YYYY-MM-DD") : "",
              batchExpDate: batchingExpiryDate
                ? moment(batchingExpiryDate).format("YYYY-MM-DD")
                : "",
              batchOpeningStock: itemDetailsData.batchingOpeningStocks,
            },
          ]
        : [],
    isBatching: batching === true ? true : false,
    isSerialization: serialisation === true ? true : false,
  };

  //Updated values fron edit
  // const categoryIdValue =
  //   !isEmpty(updatedData) && categoryOptions.length > 0
  //     ? categoryOptions.find((data) => data.label === itemCategory)
  //     : "";
  // const categoryId = !isEmpty(categoryIdValue) ? categoryIdValue.value : "";

  //update item objects
  const itemUpdateList = {
    itemId: itemDetailsData._id,
    organizationId: organizationId,
    categoryId: itemCategory && itemCategory.value ? itemCategory.value : "",
    categoryName: itemCategory && itemCategory.label ? itemCategory.label : "",
    itemName: itemDetailsData.itemName,
    isProduct: itemType == "Product" ? true : false,
    isService: itemType == "Service" ? true : false,
    salesPrice: itemDetailsData.salesPrice,
    purchasePrice: itemDetailsData.pricingPurchase,
    withTax:
      salesPriceMode && salesPriceMode.value === "With Tax" ? true : "false",
    purchaseWithTax:
      purchasePriceMode && purchasePriceMode.value === "With Tax"
        ? true
        : "false",
    // gstTypeId: gstType,
    gstPercentageId: !isEmpty(gstRate) && gstRate.value ? gstRate.value : "",
    measuringId:
      updatedData !== undefined && itemDetailsData.measuringId !== ""
        ? itemDetailsData.measuringId
        : !isEmpty(measuringUnit) || (measuringUnit && measuringUnit.length > 0)
        ? measuringUnit
        : "",
    secondarymeasuringId:
      !isEmpty(secondaryMeasuringUnit) ||
      (secondaryMeasuringUnit && secondaryMeasuringUnit.length > 0)
        ? secondaryMeasuringUnit
        : "",
    itemCode:
      itemDetailsData.itemCode !== undefined ||
      !isEmpty(itemDetailsData.itemCode)
        ? itemDetailsData.itemCode
        : "",
    barCode:
      itemDetailsData.itemCode !== undefined ||
      !isEmpty(itemDetailsData.itemCode)
        ? itemDetailsData.itemCode
        : "",
    HSNCode:
      itemType === "Service"
        ? itemDetailsData.sacCode
        : itemDetailsData.hsnCode,
    serviceCode:
      itemType === "Service" && itemDetailsData.serviceCode
        ? itemDetailsData.serviceCode
        : "",
    // serviceDescription:
    //   itemType === "Service" && itemDetailsData.serviceDescription
    //     ? itemDetailsData.serviceDescription
    //     : "",
    conversionRate: itemDetailsData.conversionsRate,
    openingStock: parseFloat(itemDetailsData.openingStocks),
    AsofDate: asOfDate,
    description:
      itemType === "Service" && itemDetailsData.serviceDescription !== ""
        ? itemDetailsData.serviceDescription
        : itemDetailsData.description,
    image: fileList.length > 0 ? fileList : "",
    createdBy: !isEmpty(userNameDetails) ? userNameDetails.user._id : "",
    customFields:
      customFieldsData.length > 0 && !isEmpty(customFieldsData[0].fieldName)
        ? customFieldsData.map((data) => {
            return {
              name: data.fieldName,
              descriptionoramount: "200",
            };
          })
        : [],
    //    serial is enable
    serialMeasuringId:
      !isEmpty(measuringUnit) || (measuringUnit && measuringUnit.length > 0)
        ? measuringUnit
        : "",
    serialOpeningStock:
      serialisation === true ? parseFloat(serialOpenStock) : "",
    serialDetails:
      serialisation === true &&
      serialData.length > 0 &&
      !isEmpty(serialData[0].serialNo)
        ? serialData.map((data) => {
            return {
              serialNo: data.serialNo,
              dateCreated: data.formattedDate,
              // _id: data._id,
            };
          })
        : [],
    batchDetails:
      batching === true
        ? [
            {
              _id: itemDetailsData.batchId,
              batchNo: itemDetailsData.batchNo,
              batchMeasuringUnitId: batchingMeasuringUnit
                ? batchingMeasuringUnit.value
                : "",
              batchasofDate: batchingAsOfDate
                ? moment(batchingAsOfDate).format("YYYY-MM-DD")
                : "",
              batchMfgDate: mfgDate ? moment(mfgDate).format("YYYY-MM-DD") : "",
              batchExpDate: batchingExpiryDate
                ? moment(batchingExpiryDate).format("YYYY-MM-DD")
                : "",
              batchOpeningStock: itemDetailsData.batchingOpeningStocks,
            },
          ]
        : [],
    isBatching: batching === true ? true : "false",
    isSerialization: serialisation === true ? true : "false",
  };

  const itemListObj = Object.keys(itemListData).forEach(
    (k) =>
      (itemListData[k] == "" || itemListData[k] == undefined) &&
      delete itemListData[k]
  );
  const itemUpdateListObj = Object.keys(itemUpdateList).forEach(
    (k) =>
      (itemUpdateList[k] == "" || itemUpdateList[k] == undefined) &&
      delete itemUpdateList[k]
  );

  // const batchDetailsList =
  //   itemDetailsData.batchNo !== "" &&
  //   batchingMeasuringUnit &&
  //   batchingMeasuringUnit.value !== "" &&
  //   batchingAsOfDate !== "" &&
  //   batchingExpiryDate !== "" &&
  //   itemDetailsData.batchingOpeningStocks !== ""
  //     ? true
  //     : false;
  // const serialValidations =
  //   serialData && serialData.length > 0
  //     ? serialData.filter(
  //         (data) =>
  //           data.serialNo == "" ||
  //           data.serialNo == null ||
  //           data.serialNo == undefined
  //       )
  //     : [];
  // const serailDetailsList =
  //   serialOpenStock !== "" && serialValidations.length == 0 ? true : false;

  const [isButtonDisabled, setIsButtonDisabled] = useState(false);
  // console.log(select, "select");

  //create items list
  const createItems = () => {
    if (simpleValidator.current.allValid()) {
      setIsButtonDisabled(true);
      setTimeout(() => {
        setIsButtonDisabled(false);
      }, 5000);
      itemListData.withTax = itemListData.withTax !== "false" ? true : false;
      itemListData.purchaseWithTax =
        itemListData.purchaseWithTax !== "false" ? true : false;
      api
        .post("/org/createitem", itemListData)
        .then((res) => {
          dispatch(loadItems(itemListId));
          toast.success("Items Added Successfully");
          handleCreateItemModal();
          setTimeout(() => {
            props.itemCreated(true);
          }, 1500);
          return res.data;
        })
        .catch((error) => {
          const errorMsg =
            (error &&
              error.response &&
              error.response.data &&
              error.response.data.error) ||
            (error &&
              error.response &&
              error.response.data &&
              error.response.data.message);
          console.log(itemListObj, "itemListObj");
          console.log(itemUpdateListObj, "itemUpdateListObj");
          toast.error(errorMsg || "An Error while adding the items");
          return Promise.reject(error);
        });
      // dispatch(createItemList(itemListData));
    } else {
      simpleValidator.current.showMessages();
      forceUpdate(1);
    }
  };

  //create items list
  const updateItems = () => {
    if (simpleValidator.current.allValid()) {
      setIsButtonDisabled(true);
      setTimeout(() => {
        setIsButtonDisabled(false);
      }, 5000);
      // dispatch(updateItemList(itemUpdateList));
      itemUpdateList.withTax =
        itemUpdateList.withTax !== "false" ? true : false;
      itemUpdateList.purchaseWithTax =
        itemUpdateList.purchaseWithTax !== "false" ? true : false;
      itemUpdateList.isBatching =
        itemUpdateList.isBatching !== "false" ? true : false;
      itemUpdateList.isSerialization =
        itemUpdateList.isSerialization !== "false" ? true : false;
      // itemListData.HSNCode =
      //   itemListData.HSNCode !== "" ? itemListData.HSNCode : "";
      api
        .put("/org/updateitem", itemUpdateList)
        .then((res) => {
          dispatch(loadItems(itemListId));
          toast.success("Items Updated Successfully");
          props.updatedItemValues(itemDetailsData._id);
          handleCreateItemModal();
          setTimeout(() => {
            props.itemCreated(true);
          }, 1000);
          return res.data;
        })
        .catch((error) => {
          const errorMsg =
            (error &&
              error.response &&
              error.response.data &&
              error.response.data.error) ||
            (error &&
              error.response &&
              error.response.data &&
              error.response.data.message);
          toast.error(errorMsg || "An Error while updating the items");
          return Promise.reject(error);
        });
    } else {
      simpleValidator.current.showMessages();
      forceUpdate(1);
    }
  };

  const handleCreateItemModal = () => {
    setCreateItemModal(false);
    props.modalClose(false);
  };

  const [isCategoryButtonDisabled, setIsCategoryButtonDisabled] =
    useState(false);

  //category api integrations
  const createCategory = () => {
    if (!isEmpty(categoryName)) {
      setIsCategoryButtonDisabled(true);
      setTimeout(() => {
        setIsCategoryButtonDisabled(false);
      }, 5000);
      const categoryList = {
        categoryName: categoryName,
        organizationId: organizationId,
        shortCode: shortCode,
        description: description,
        createdBy: !isEmpty(userNameDetails) ? userNameDetails.user._id : "",
      };

      dispatch(createCategoryList(categoryList));
      setTimeout(() => {
        dispatch(loadCategory(itemListId));
        setItemCategoryModal(false);
        setCategoryValidations(false);
        // toast.success();
      }, 1000);
    } else {
      setCategoryValidations(true);
    }
  };

  //  edit api creation
  const updateCategoryApi = () => {
    if (!isEmpty(categoryName)) {
      setIsCategoryButtonDisabled(true);
      setTimeout(() => {
        setIsCategoryButtonDisabled(false);
      }, 6000);
      const categoryDetails = {
        categoryName: categoryName,
        organizationId: organizationId,
        shortCode: shortCode,
        description: description,
        createdBy: !isEmpty(userNameDetails) ? userNameDetails.user._id : "",
      };

      api
        .put("/org/editexpensecategory", categoryDetails)
        .then((res) => {
          toast.success("Item categories updated successfully");
          setItemCategoryModal(false);
          dispatch(
            loadCategory({
              organizationId: organizationId,
            })
          );
          return res.data;
        })
        .catch((error) => {
          const errorMsg =
            error &&
            error.response &&
            error.response.data &&
            error.response.data.message;
          toast.error(
            errorMsg || "An Error while updating the expense caegory"
          );
          return Promise.reject(error);
        });
    } else {
      toast.error("The expense name field is required");
    }
  };

  //delete api creation
  const deleteCategoryApi = () => {
    setIsDeleteButtonDisabled(true);
    setTimeout(() => {
      setIsDeleteButtonDisabled(false);
    }, 6000);
    const categoryDetails = {
      // organizationId: organizationId,
      // expenseName: expenseCategory.expenseName,
      // deletedBy: userId,
      // expensecategoryId: expenseCategory._id,
    };

    api
      .post("/org/deleteexpensecategory", categoryDetails)
      .then((res) => {
        toast.error("Expense categories deleted successfully");
        setDeleteCategory(false);
        dispatch(
          loadCategory({
            organizationId: organizationId,
          })
        );
        return res.data;
      })
      .catch((error) => {
        const errorMsg =
          error &&
          error.response &&
          error.response.data &&
          error.response.data.message;
        toast.error(errorMsg || "An Error while deleting the expense caegory");
        return Promise.reject(error);
      });
  };

  useBeforeUnload({
    when: !isEmpty(asOfDate),
    message: "Are you sure you want to leave?",
  });

  //updated data's from item selections
  useEffect(() => {
    if (!isEmpty(updatedData)) {
      // const gstPercentageName =
      //   updatedData && updatedData.gstPercentageName
      //     ? updatedData.gstPercentageName
      //     : [];
      const gstPercentageName =
        updatedData && updatedData.gstPercentageName
          ? updatedData.gstPercentageName
          : "";
      const gstPercentageId =
        updatedData && updatedData.gstPercentageName
          ? updatedData.gstPercentageId
          : "";
      const measuringName =
        updatedData && updatedData.measuringName
          ? updatedData.measuringName
          : [];
      // const categoryName =
      //   updatedData && updatedData.categoryName ? updatedData.categoryName : [];

      const itemType =
        updatedData && updatedData.isProduct === true
          ? "Product"
          : updatedData && updatedData.isService === true
          ? "Service"
          : [];
      setItemCategory({
        label: updatedData.categoryName,
        value: updatedData.categoryId,
      });
      setItemType(itemType);
      setGstRate(
        gstPercentageId !== undefined
          ? {
              label: gstPercentageName,
              value: gstPercentageId,
            }
          : []
      );
      setMeasuringUnit(measuringName);

      setSalesPriceMode(
        updatedData.withTax === true
          ? { label: "With Tax", value: "With Tax" }
          : { label: "Without Tax", value: "Without Tax" }
      );
      setPurchasePriceMode(
        updatedData.purchaseWithTax === true
          ? { label: "With Tax", value: "With Tax" }
          : { label: "Without Tax", value: "Without Tax" }
      );
      const updatedBatchDetails =
        updatedData.batchDetails && updatedData.batchDetails.length > 0
          ? updatedData.batchDetails[0]
          : "";
      setBatchingMeasuringUnit(
        updatedBatchDetails.batchMeasuringUnitName
          ? {
              label: updatedBatchDetails.batchMeasuringUnitName,
              value: updatedBatchDetails.batchMeasuringUnitId,
            }
          : []
      );
      setSerialMeasuringUnit(
        updatedData.serialMeasuringName
          ? {
              label: updatedData.serialMeasuringName,
              value: updatedData.serialMeasuringId,
            }
          : []
      );
      setBatchingAsOfDate(
        updatedBatchDetails && updatedBatchDetails.batchasofDate
          ? moment(updatedBatchDetails.batchasofDate).format("YYYY-MM-DD")
          : ""
      );
      setMfgDate(
        updatedBatchDetails && updatedBatchDetails.batchMfgDate
          ? moment(updatedBatchDetails.batchMfgDate).format("YYYY-MM-DD")
          : ""
      );
      setBatchingExpiryDate(
        updatedBatchDetails && updatedBatchDetails.batchExpDate
          ? moment(updatedBatchDetails.batchExpDate).format("YYYY-MM-DD")
          : ""
      );
      setBatching(
        updatedData.isBatching !== undefined && updatedData.isBatching === true
          ? true
          : false
      );
      setSerialisation(
        updatedData.isSerialization !== undefined &&
          updatedData.isSerialization === true
          ? true
          : false
      );

      setSerialOpenStock(updatedData.serialOpeningStock);
      const serialDetailsArray =
        updatedData.serialDetails.length > 0
          ? updatedData.serialDetails.map((data) => {
              return {
                serialNo: data.serialNo,
                _id: data._id,
                date: moment(data.dateCreated).format("Do MMM YYYY"),
                formattedDate: moment(data.dateCreated).format("YYYY-MM-DD"),
              };
            })
          : [
              {
                serialNo: "",
                date: moment().format("Do MMM YYYY"),
                formattedDate: moment().format("YYYY-MM-DD"),
                _id: "",
              },
            ];
      setSerialData(serialDetailsArray);
      setItemDetailsData({
        batchId: updatedBatchDetails._id,
        measuringId: updatedBatchDetails.measuringId,
        batchMeasuringId: updatedBatchDetails.batchMeasuringUnitId,
        _id: updatedData && updatedData._id ? updatedData._id : "",
        itemName:
          updatedData && updatedData.itemName ? updatedData.itemName : "",
        itemCode:
          updatedData && updatedData.itemCode ? updatedData.itemCode : "",

        batchNo: updatedBatchDetails ? updatedBatchDetails.batchNo : "",
        batchingOpeningStocks: updatedBatchDetails
          ? updatedBatchDetails.batchOpeningStock
          : "",
        openingStocks:
          updatedData && updatedData.openingStock !== null
            ? updatedData.openingStock
            : updatedData.noofStock
            ? updatedData.noofStock
            : "",
        hsnCode: updatedData && updatedData.HSNCode ? updatedData.HSNCode : "",
        salesPrice:
          updatedData && updatedData.salesPrice ? updatedData.salesPrice : "",
        pricingPurchase:
          updatedData && updatedData.purchasePrice
            ? updatedData.purchasePrice
            : "",
        conversionsRate: "",
        lowStockQuantity: "",
        description:
          updatedData && updatedData.description ? updatedData.description : "",
        sacCode: updatedData && updatedData.HSNCode ? updatedData.HSNCode : "",
        serviceCode:
          updatedData && updatedData.serviceCode ? updatedData.serviceCode : "",
        serviceDescription:
          updatedData && updatedData.description ? updatedData.description : "",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [updatedData]);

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
    <div>
      {/* Create item modal */}
      <Modal
        open={createItemModal}
        // title={props.mode === "Update" ? "Update Item" : "Create New Item"}
        title={
          <>
            <div className="flex items-center">
              <span>
                {props.mode === "Update" ? "Update Item" : "Create New Item"}
              </span>
              <Tooltip
                title="Tutorial video"
                placement="right"
                rootClassName="text-[10px]"
              >
                <div
                  className="cursor-pointer ml-2"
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
                    className="absolute top-2 right-2 text-gray-500"
                  >
                    ✖
                  </button>
                  <video
                    ref={videoRef}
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
          </>
        }
        onOk={() => {
          if (props.mode === "Update") {
            updateItems();
          } else {
            createItems();
          }
        }}
        closeIcon
        maskClosable={false}
        okText={props.mode === "Update" ? "Update" : "Save"}
        okButtonProps={{
          disabled: isButtonDisabled
            ? true
            : !isEmpty(itemDetailsData.itemName) &&
              itemType &&
              itemCategory &&
              !isButtonDisabled
            ? false
            : true,
        }}
        style={{
          fontFamily: "Poppins",
        }}
        width={850}
        height={"100%"}
        className="mt-[-90px]"
        onCancel={() => {
          handleCreateItemModal();
        }}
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
            width: "105.9%",
            marginLeft: "-24px",
          }}
        />
        <Col span={24}>
          <Row>
            <Col
              span={6}
              className="h-[350px] border border-gray-200 rounded-md p-4"
            >
              <div
                style={{
                  fontFamily: "Poppins",
                }}
                className={
                  menuSelected === "Basic Details"
                    ? "bg-[#8d8d8d26] pt-[5px] pb-[5px] pl-[5px] pr-[4px] flex border rounded-md text-[#063b91] cursor-pointer mb-[-4px]"
                    : "flex pt-[5px] pb-[5px] hover:rounded-md hover:bg-gray-200 pl-[5px] pr-[4px] cursor-pointer mb-[-4px]"
                }
                onClick={() => setMenuSelected("Basic Details")}
              >
                <DatabaseFilled className="mt-[1px]" />
                <h1 className="ml-2 flex text-[14px] mb-[-4px]">
                  Basic Details <p className="ml-2 text-[red] text-[12px]">*</p>
                </h1>
              </div>
              {batching === true && itemType !== "Service" ? (
                <div
                  style={{
                    fontFamily: "Poppins",
                  }}
                  className={
                    menuSelected === "Batch Details"
                      ? "bg-[#8d8d8d26] mt-4 pt-[5px] pb-[5px] pl-[5px] pr-[4px] flex border rounded-md text-[#063b91] cursor-pointer mb-[-4px]"
                      : "flex pt-[5px] mt-4 pb-[5px] hover:rounded-md hover:bg-gray-200 pl-[5px] pr-[4px] cursor-pointer mb-[-4px]"
                  }
                  onClick={() => setMenuSelected("Batch Details")}
                >
                  <BarsOutlined className="mt-[1px]" />
                  <h1 className="ml-2 flex text-[14px] mb-[-4px]">
                    Batch Details
                  </h1>
                </div>
              ) : (
                ""
              )}
              {serialisation === true ? (
                <div
                  style={{
                    fontFamily: "Poppins",
                  }}
                  className={
                    menuSelected === "Serialisation"
                      ? "bg-[#8d8d8d26] mt-4 pt-[5px] pb-[5px] pl-[5px] pr-[4px] flex border rounded-md text-[#063b91] cursor-pointer mb-[-4px]"
                      : "flex pt-[5px] mt-4 pb-[5px] hover:rounded-md hover:bg-gray-200 pl-[5px] pr-[4px] cursor-pointer mb-[-4px]"
                  }
                  onClick={() => setMenuSelected("Serialisation")}
                >
                  <PercentageOutlined className="mt-[1px]" />
                  <h1 className="ml-2 flex text-[14px] mb-[-4px]">
                    Serialization{" "}
                  </h1>
                </div>
              ) : (
                false
              )}

              <Divider
                style={{
                  borderWidth: "0.2px",
                  width: "119%",
                  marginLeft: "-17px",
                }}
              />

              <div className="font-semibold purchase-label mt-[-2px] mb-2">
                Advance Details
              </div>
              {itemList.map((data, index) => {
                return (
                  <>
                    {(data.type !== "service" ||
                      data.type === "product/service") &&
                    itemType === "Product" ? (
                      <div
                        style={{
                          fontFamily: "Poppins",
                          opacity: 2,
                        }}
                        className={
                          menuSelected === data.label
                            ? "flex bg-[#8d8d8d26] mt-4 mb-2 pt-[5px] pb-[5px] pl-[5px] pr-[4px] rounded-md text-[#063b91] cursor-pointer"
                            : isEmpty(itemDetailsData.itemName)
                            ? "pointer-events-none opacity-1 flex hover:bg-gray-200 hover:rounded-md mt-4 mb-2 pt-[4px]  pb-[3px] pl-[5px] pr-[3px]"
                            : data.label === "Custom Fields"
                            ? "pointer-events-none opacity-1 flex hover:bg-gray-200 hover:rounded-md mt-4 mb-2 pt-[4px]  pb-[3px] pl-[5px] pr-[3px]"
                            : "flex hover:bg-gray-200 hover:rounded-md mt-4 mb-2 pt-[4px]  pb-[3px] pl-[5px] pr-[3px] cursor-pointer"
                        }
                        key={index}
                        onClick={() => setMenuSelected(data.label)}
                      >
                        {" "}
                        <p
                          className={
                            data.label === "Custom Fields"
                              ? "mt-[1px] text-[#a3a3a3]"
                              : "mt-[1px]"
                          }
                        >
                          {data.icon}
                        </p>
                        <h1
                          className={
                            data.label === "Custom Fields"
                              ? "ml-2 text-[14px] text-[#a3a3a3]"
                              : "ml-2 text-[14px]"
                          }
                        >
                          {data.label}
                        </h1>
                      </div>
                    ) : (data.type === "service" ||
                        data.type === "product/service") &&
                      itemType === "Service" ? (
                      <div
                        style={{
                          fontFamily: "Poppins",
                          opacity: 2,
                        }}
                        className={
                          menuSelected === data.label
                            ? "flex bg-[#8d8d8d26] mt-4 mb-2 pt-[5px] pb-[5px] pl-[5px] pr-[4px] rounded-md text-[#063b91] cursor-pointer"
                            : isEmpty(itemDetailsData.itemName)
                            ? "pointer-events-none opacity-1 flex hover:bg-gray-200 hover:rounded-md mt-4 mb-2 pt-[4px]  pb-[3px] pl-[5px] pr-[3px]"
                            : data.label === "Custom Fields"
                            ? "pointer-events-none opacity-1 flex hover:bg-gray-200 hover:rounded-md mt-4 mb-2 pt-[4px]  pb-[3px] pl-[5px] pr-[3px]"
                            : "flex hover:bg-gray-200 hover:rounded-md mt-4 mb-2 pt-[4px]  pb-[3px] pl-[5px] pr-[3px] cursor-pointer"
                        }
                        key={index}
                        onClick={() => setMenuSelected(data.label)}
                      >
                        {" "}
                        <p
                          className={
                            data.label === "Custom Fields"
                              ? "mt-[1px] text-[#a3a3a3]"
                              : "mt-[1px]"
                          }
                        >
                          {data.icon}
                        </p>
                        <h1
                          className={
                            data.label === "Custom Fields"
                              ? "ml-2 text-[14px] text-[#a3a3a3]"
                              : "ml-2 text-[14px]"
                          }
                        >
                          {data.label}
                        </h1>
                      </div>
                    ) : (
                      ""
                    )}
                  </>
                );
              })}
            </Col>

            {/* Component of items */}
            <Col
              span={17}
              className={
                menuSelected === "Basic Details"
                  ? "items-basic-details-card ml-3 pr-2 border border-gray-200 rounded-md p-4"
                  : menuSelected === "Stock Details"
                  ? "items-stock-details-card ml-3 pr-2 border border-gray-200 rounded-md p-4"
                  : "ml-3 h-[100%] border border-gray-200 rounded-md p-4"
              }
            >
              {menuSelected === "Custom Fields" ? (
                <div className="w-[100%] h-[262px] mt-[10%]">
                  <div
                    style={{
                      fontFamily: "Poppins",
                    }}
                    className="text-center"
                  >
                    <Image
                      className="text-center"
                      src={customFieldsLogo}
                      preview={false}
                    />
                    <h1 className="text-center">
                      You don't have any custom fields created yet
                    </h1>

                    <div
                      onClick={() => setItemSettings(true)}
                      className="mt-3 flex justify-center"
                      style={{
                        pointerEvents: !isEmpty(updatedData) ? "none" : "",
                        opacity: !isEmpty(updatedData) ? 2 : "",
                      }}
                    >
                      <div className="rounded-md cursor-pointer bg-[#e7f4fd] p-2 hover:border hover:border-blue-500 text-[#0c8ce9]">
                        <PlusOutlined className="mr-1" />
                        Create Custom Fields
                      </div>
                    </div>
                  </div>
                </div>
              ) : menuSelected === "Pricing Details" ? (
                <Col span={24}>
                  <Row className="mt-3">
                    <Col span={12} className="pr-4">
                      <Typography
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-[#667085] mb-1 flex"
                      >
                        Sales Price
                        <p className="text-[red] text-[12px] ml-1">*</p>
                      </Typography>

                      <Input
                        name="salesPrice"
                        value={itemDetailsData.salesPrice}
                        onChange={(e) => handleItemChange(e)}
                        addonAfter={
                          <Select
                            value={salesPriceMode}
                            onChange={(e, options) =>
                              setSalesPriceMode({
                                label: options.label,
                                value: e,
                              })
                            }
                            // defaultValue={"With Tax"}
                            style={{
                              width: 130,
                              height: 40,
                            }}
                            options={[
                              {
                                label: "With Tax",
                                value: "With Tax",
                              },

                              {
                                label: "Without Tax",
                                value: "Without Tax",
                              },
                            ]}
                          />
                        }
                        type="text"
                        prefix={"₹ "}
                        placeholder="ex: ₹100"
                        className="pb-[10px] pt-1"
                        // style={{
                        //   padding: "12px"
                        // }}
                      />
                      <p className="text-start text-[red] mt-2 mb-3">
                        {simpleValidator.current.message(
                          "salesPrice",
                          itemDetailsData.salesPrice,
                          "required"
                        )}
                      </p>
                    </Col>
                    <Col span={12} className="pr-4">
                      <Typography
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-[#667085] mb-3 flex"
                      >
                        Purchase Price{" "}
                        {/* <p className="text-[red] text-[12px] ml-1">*</p> */}
                      </Typography>

                      <Input
                        name="pricingPurchase"
                        value={itemDetailsData.pricingPurchase}
                        onChange={(e) => handleItemChange(e)}
                        addonAfter={
                          <Select
                            value={purchasePriceMode}
                            onChange={(e, options) =>
                              setPurchasePriceMode({
                                label: options.label,
                                value: e,
                              })
                            }
                            // defaultValue={"With Tax"}
                            style={{
                              width: 130,
                              height: 40,
                            }}
                            options={[
                              {
                                label: "With Tax",
                                value: "With Tax",
                              },

                              {
                                label: "Without Tax",
                                value: "Without Tax",
                              },
                            ]}
                          />
                        }
                        type="text"
                        prefix={"₹ "}
                        placeholder="ex: ₹100"
                      />
                      {/* <p className="text-start text-[red] mt-2 mb-3">
                        {simpleValidator.current.message(
                          "purchasePrice",
                          itemDetailsData.pricingPurchase,
                          "required"
                        )}
                      </p> */}
                    </Col>
                    <Col span={12} className="pr-4 mt-3">
                      <Typography
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-[#667085] font-poppins mb-2"
                      >
                        GST Tax Rate(%)
                      </Typography>
                      <Select
                        allowClear
                        placeholder="Select Tax"
                        className="h-[40px] w-[100%]"
                        value={gstRate}
                        // onChange={(e, options) =>
                        //   setGstRate({ value: e, label: options.label })
                        // }
                        onChange={(newValue, option) => {
                          if (!newValue) {
                            setGstRate(undefined);
                          } else {
                            setGstRate({
                              label: option?.label,
                              value: newValue,
                            });
                          }
                        }}
                        showSearch
                        optionFilterProp="label"
                        filterOption={(input, option) =>
                          // console.log(option, "options")
                          // console.log(input, "inputs")
                          (option?.label ?? "")
                            .toLowerCase()
                            .includes(input.toLowerCase())
                        }
                        options={
                          recordsMetaData
                            ? recordsMetaData.gstPercentageOptions
                            : ""
                        }
                      />
                    </Col>
                  </Row>
                </Col>
              ) : menuSelected === "Batch Details" &&
                batching === true &&
                itemType !== "Service" ? (
                <Col span={24}>
                  <Row className="mt-3">
                    <Col span={12} className="pr-4 mb-2">
                      <Typography
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-[#667085] mb-1 flex"
                      >
                        Batch No
                      </Typography>

                      <Input
                        name="batchNo"
                        value={itemDetailsData.batchNo}
                        onChange={(e) => handleItemChange(e)}
                        type="text"
                        className="p-2"
                        placeholder="Batch #1"
                      />

                      {/* <p className="text-start text-[red] mt-2 mb-3">
                        {batching === true && itemDetailsData.batchNo === ""
                          ? "the batch no field is required"
                          : ""}
                      </p> */}
                    </Col>
                    <Col span={12} className="pr-4 mb-2">
                      <Typography
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-[#667085] mb-1"
                      >
                        Measuring Unit
                      </Typography>
                      <Select
                        allowClear
                        placeholder="Select Unit"
                        className="h-[40px] w-[100%]"
                        value={batchingMeasuringUnit}
                        // onChange={(e, options) =>
                        //   setBatchingMeasuringUnit({
                        //     label: options.label,
                        //     value: e,
                        //   })
                        // }
                        onChange={(newValue, option) => {
                          if (!newValue) {
                            setBatchingMeasuringUnit(undefined);
                          } else {
                            setBatchingMeasuringUnit({
                              label: option?.label,
                              value: newValue,
                            });
                          }
                        }}
                        showSearch
                        optionFilterProp="label"
                        filterOption={(input, option) =>
                          // console.log(option, "options")
                          // console.log(input, "inputs")
                          (option?.label ?? "")
                            .toLowerCase()
                            .includes(input.toLowerCase())
                        }
                        options={
                          recordsMetaData ? recordsMetaData.unitOptions : []
                        }
                      />
                      {/* <p className="text-start text-[red] mt-2 mb-3">
                        {batching === true &&
                        (batchingMeasuringUnit === "" ||
                          batchingMeasuringUnit.length === 0)
                          ? "the measuring unit field is required"
                          : ""}
                      </p> */}
                    </Col>

                    <Col span={12} className="pr-4 mb-2">
                      <Typography
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-[#667085] mb-1 flex"
                      >
                        {" "}
                        Opening Stock
                      </Typography>

                      <Input
                        name="batchingOpeningStocks"
                        value={itemDetailsData.batchingOpeningStocks}
                        onChange={(e) => handleItemChange(e)}
                        addonAfter="PCS"
                        type="text"
                        className="item-stock"
                        placeholder="Enter Opening Stock"
                      />
                      {/* <p className="text-start text-[red] mt-2 mb-3">
                        {batching === true &&
                        itemDetailsData.batchingOpeningStocks === ""
                          ? "the opening stocks field is required"
                          : ""}
                      </p> */}
                    </Col>
                    <Col span={12} className="pr-4 mb-2">
                      <Typography
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-[#667085] mb-1 flex"
                      >
                        As of Date
                      </Typography>

                      <DatePicker
                        className={
                          media == "sm"
                            ? "rounded-md border border-1 h-[40px] w-[110%] mt-1 mb-2 pl-2"
                            : media == "xs"
                            ? "rounded-md border border-1 h-[40px] w-[125%] mt-1 mb-2 pl-2"
                            : media == "xl" || media == "xxl" || media == "lg"
                            ? "rounded-md border border-1 h-[40px] w-[135%] mt-1 mb-2 pl-2"
                            : "rounded-md border border-1 h-[40px] w-[125%] pl-2"
                        }
                        toggleCalendarOnIconClick={true}
                        icon={
                          <BiCalendar
                            className={
                              media == "sm"
                                ? "top-[5px] text-[16px] right-[-133px] text-[#9e9e9e]"
                                : media == "xs"
                                ? "top-[5px] text-[16px] right-[-30px] text-[#9e9e9e]"
                                : media == "xl" ||
                                  media == "xxl" ||
                                  media == "lg"
                                ? "top-[7px] text-[16px] right-[-61px] text-[#9e9e9e]"
                                : "top-[3px] text-[16px] right-[-30px] text-[#9e9e9e]"
                            }
                          />
                        }
                        placeholderText="Select Date"
                        showIcon
                        minDate={moment().format("YYYY-MM-DD")}
                        selected={batchingAsOfDate}
                        onChange={(date) => {
                          setBatchingAsOfDate(date);
                        }}
                      />
                      {/* <p className="text-start text-[red] mt-2 mb-3">
                        {batching === true && batchingAsOfDate === ""
                          ? "the as of date field is required"
                          : ""}
                      </p> */}
                    </Col>
                    <Col span={12} className="pr-4 mb-2">
                      <Typography
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-[#667085] mb-1 flex"
                      >
                        Expiry Date
                      </Typography>

                      <DatePicker
                        selected={batchingExpiryDate}
                        className={
                          media == "sm"
                            ? "rounded-md border border-1 h-[40px] w-[110%] mt-1 mb-2 pl-2"
                            : media == "xs"
                            ? "rounded-md border border-1 h-[40px] w-[125%] mt-1 mb-2 pl-2"
                            : media == "xl" || media == "xxl" || media == "lg"
                            ? "rounded-md border border-1 h-[40px] w-[135%] mt-1 mb-2 pl-2"
                            : "rounded-md border border-1 h-[40px] w-[125%] pl-2"
                        }
                        toggleCalendarOnIconClick={true}
                        icon={
                          <BiCalendar
                            className={
                              media == "sm"
                                ? "top-[5px] text-[16px] right-[-133px] text-[#9e9e9e]"
                                : media == "xs"
                                ? "top-[5px] text-[16px] right-[-30px] text-[#9e9e9e]"
                                : media == "xl" ||
                                  media == "xxl" ||
                                  media == "lg"
                                ? "top-[7px] text-[16px] right-[-61px] text-[#9e9e9e]"
                                : "top-[3px] text-[16px] right-[-30px] text-[#9e9e9e]"
                            }
                          />
                        }
                        showIcon
                        onChange={(date) => {
                          setBatchingExpiryDate(date);
                        }}
                        placeholderText="Select Expiry Date"
                      />
                      {/* <p className="text-start text-[red] mt-2 mb-3">
                        {batching === true && batchingExpiryDate === ""
                          ? "the expiry date field is required"
                          : ""}
                      </p> */}
                    </Col>
                    <Col span={12} className="pr-4 mb-2">
                      <Typography
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-[#667085] mb-1 flex"
                      >
                        MFG Date
                      </Typography>

                      <DatePicker
                        selected={mfgDate}
                        className={
                          media == "sm"
                            ? "rounded-md border border-1 h-[40px] w-[110%] mt-1 mb-2 pl-2"
                            : media == "xs"
                            ? "rounded-md border border-1 h-[40px] w-[125%] mt-1 mb-2 pl-2"
                            : media == "xl" || media == "xxl" || media == "lg"
                            ? "rounded-md border border-1 h-[40px] w-[135%] mt-1 mb-2 pl-2"
                            : "rounded-md border border-1 h-[40px] w-[125%] pl-2"
                        }
                        toggleCalendarOnIconClick={true}
                        icon={
                          <BiCalendar
                            //   size={30}

                            className={
                              media == "sm"
                                ? "top-[5px] text-[16px] right-[-33px] text-[#9e9e9e]"
                                : media == "xs"
                                ? "top-[5px] text-[16px] right-[-30px] text-[#9e9e9e]"
                                : media == "xl" ||
                                  media == "xxl" ||
                                  media == "lg"
                                ? "top-[7px] text-[16px] right-[-61px] text-[#9e9e9e]"
                                : "top-[3px] text-[16px] right-[-30px] text-[#9e9e9e]"
                            }
                          />
                        }
                        showIcon
                        onChange={(date) => {
                          setMfgDate(date);
                        }}
                        placeholderText="Select Mfg Date"
                      />
                      {/* <p className="text-start text-[red] mt-2 mb-3">
                        {batching === true && mfgDate === ""
                          ? "the mfg date field is required"
                          : ""}
                      </p> */}
                    </Col>
                  </Row>
                </Col>
              ) : menuSelected === "Serialisation" && serialisation === true ? (
                <Col
                  // style={{
                  //   pointerEvents: !isEmpty(updatedData) ? "none" : "",
                  //   opacity: !isEmpty(updatedData) ? 2 : "",
                  // }}
                  span={24}
                >
                  <Row>
                    <Col span={12} className="pr-4 mb-2">
                      <Typography
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-[#667085] mb-1 flex"
                      >
                        {" "}
                        Opening Stock
                      </Typography>

                      <Input
                        name="serialOpenStock"
                        value={serialOpenStock}
                        onChange={(e) => {
                          setSerialOpenStock(e.target.value);

                          if (e.target.value > 0) {
                            setSerialData((prev) => {
                              const newLength = Number(e.target.value);
                              const updated = [];

                              // Fill existing values first
                              prev.forEach((item, index) => {
                                if (index < newLength) {
                                  updated.push(item);
                                }
                              });

                              // Fill remaining with empty serialNo
                              const extraCount = newLength - updated.length;
                              Array(extraCount)
                                .fill()
                                .forEach(() => {
                                  updated.push({
                                    serialNo: "",
                                    date: moment().format("Do MMM YYYY"),
                                    formattedDate:
                                      moment().format("YYYY-MM-DD"),
                                    _id: "",
                                  });
                                });

                              return updated;
                            });
                          } else if (e.target.value === "") {
                            setSerialData([
                              {
                                serialNo: "",
                                date: moment().format("Do MMM YYYY"),
                                formattedDate: moment().format("YYYY-MM-DD"),
                                _id: "",
                              },
                            ]);
                          }
                        }}
                        type="text"
                        className="item-stock"
                        addonAfter="PCS"
                        placeholder="Enter Opening Stock"
                      />
                      {/* <p className="text-start text-[red] mt-2 mb-3">
                        {serialisation === true
                          ? simpleValidator.current.message(
                              "serialOpenStock",
                              serialOpenStock,
                              "required"
                            )
                          : ""}
                       
                      </p> */}
                    </Col>
                    <Col span={12} className="pr-4 mb-2">
                      <Typography
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-[#667085] mb-1"
                      >
                        Measuring Unit
                      </Typography>
                      <Select
                        allowClear
                        placeholder="Select Unit"
                        className="h-[40px] w-[100%]"
                        value={serialMeasuringUnit}
                        showSearch
                        optionFilterProp="label"
                        filterOption={(input, option) =>
                          // console.log(option, "options")
                          // console.log(input, "inputs")
                          (option?.label ?? "")
                            .toLowerCase()
                            .includes(input.toLowerCase())
                        }
                        // onChange={(e, options) =>
                        //   setSerialMeasuringUnit({
                        //     label: options.label,
                        //     value: e,
                        //   })
                        // }
                        onChange={(newValue, option) => {
                          if (!newValue) {
                            setSerialMeasuringUnit(undefined);
                          } else {
                            setSerialMeasuringUnit({
                              label: option?.label,
                              value: newValue,
                            });
                          }
                        }}
                        options={
                          recordsMetaData ? recordsMetaData.unitOptions : []
                        }
                      />
                    </Col>
                    <Col span={24} className="pr-4 mb-2">
                      <div>
                        <table className="table-serial table-responsive">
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
                                  <td className="table-data flex justify-between">
                                    <Input
                                      name="serialNo"
                                      value={data.serialNo}
                                      placeholder="Enter Custom Field name"
                                      // className="w-[90%]"
                                      onChange={(e) =>
                                        handleSerialDataChange(
                                          e,
                                          "serialNo",
                                          index
                                        )
                                      }
                                    />
                                  </td>
                                  <td className="table-data">{data.date}</td>
                                  <td className="table-data">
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
                              <td className="table-data">
                                <div
                                  onClick={() => addSerialData()}
                                  className="cursor-pointer text-[#1677ff]"
                                >
                                  <PlusOutlined className="mr-2" />
                                  Add New Serial No
                                </div>
                              </td>
                              <td className="table-data" colSpan={2}>
                                <div className="flex">
                                  <BiQrScan className="mr-2 mt-1" />
                                  <p>Scan Serial No</p>
                                </div>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                        {/* {serialisation === true &&
                        serialValidations.length > 0 ? (
                          <p className="text-start text-[red] mt-2 mb-3">
                            Serial data field is required
                          </p>
                        ) : (
                          ""
                        )} */}
                      </div>
                    </Col>
                  </Row>
                </Col>
              ) : menuSelected === "Stock Details" ? (
                <Col
                  // style={{
                  //   pointerEvents: !isEmpty(updatedData) ? "none" : "",
                  //   opacity: !isEmpty(updatedData) ? 2 : "",
                  // }}
                  span={24}
                >
                  <Row className="mt-3">
                    <Col span={12} className="pr-4">
                      <Typography
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-[#667085] mb-1 flex"
                      >
                        Item Code
                      </Typography>

                      <Input
                        name="itemCode"
                        value={itemDetailsData.itemCode}
                        onChange={(e) => handleItemChange(e)}
                        suffix={
                          <div
                            onClick={() => {
                              api
                                .post("/org/generatebarcode")
                                .then((res) => {
                                  setItemDetailsData({
                                    ...itemDetailsData,
                                    itemCode: res.data.barcodeId,
                                  });
                                  return res.data;
                                })
                                .catch((error) => Promise.reject(error));
                            }}
                            className="cursor-pointer p-[6px] mr-[-11px] bg-[#e7f4fd]"
                          >
                            <h1 className="text-[#1677ff]">Generate Barcode</h1>
                          </div>
                        }
                        type="text"
                        className="pr-[12px] pl-1 pt-0 pb-0"
                        placeholder="Ex: ITM3765"
                      />
                    </Col>

                    <Col span={12} className="pr-4">
                      <Typography
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-[#667085] mb-1 flex"
                      >
                        HSN Code
                      </Typography>

                      <Input
                        name="hsnCode"
                        value={itemDetailsData.hsnCode}
                        onChange={(e) => handleItemChange(e)}
                        type="text"
                        className="p-2"
                        placeholder="ex: 3050"
                      />
                      {/* <p className="text-start text-[red] mt-2 mb-3">
                        {itemType == "Product"
                          ? simpleValidator.current.message(
                              "hsnCode",
                              itemDetailsData.hsnCode,
                              "required"
                            )
                          : ""}
                        
                      </p> */}
                    </Col>
                  </Row>
                  <Row className="mt-3">
                    <Col span={24} className="pr-4">
                      <Row>
                        <Col span={12} className="pr-4">
                          <Typography
                            style={{
                              fontFamily: "Poppins",
                            }}
                            className="text-[#667085] mb-1"
                          >
                            Measuring Unit
                          </Typography>
                          <Select
                            placeholder="Select Unit"
                            value={measuringUnit}
                            onChange={(e) => setMeasuringUnit(e)}
                            className="h-[40px] w-[100%]"
                            disabled
                            showSearch
                            optionFilterProp="label"
                            filterOption={(input, option) =>
                              // console.log(option, "options")
                              // console.log(input, "inputs")
                              (option?.label ?? "")
                                .toLowerCase()
                                .includes(input.toLowerCase())
                            }
                            options={
                              recordsMetaData ? recordsMetaData.unitOptions : []
                            }
                          />
                        </Col>
                      </Row>

                      {alternativeUnit === true ? (
                        <Row className="mt-4 bg-[#ededed] pt-3 pb-3 rounded-md">
                          <Col span={12} className="pl-4 pr-4">
                            <Typography
                              style={{
                                fontFamily: "Poppins",
                              }}
                              className="text-[#667085] mb-1"
                            >
                              Secondary Unit
                            </Typography>
                            <Select
                              placeholder="Select Secondary Unit"
                              className="h-[40px] w-[100%]"
                              value={secondaryMeasuringUnit}
                              onChange={(e) => setSecondaryMeasuringUnit(e)}
                              options={
                                recordsMetaData
                                  ? recordsMetaData.unitOptions
                                  : []
                              }
                            />
                          </Col>
                          <Col span={12} className="pr-4">
                            <Typography
                              style={{
                                fontFamily: "Poppins",
                              }}
                              className="text-[#667085] mb-1 flex"
                            >
                              {" "}
                              Conversion Rate
                            </Typography>

                            <Input
                              name="conversionsRate"
                              value={itemDetailsData.conversionsRate}
                              onChange={(e) => handleItemChange(e)}
                              prefix={
                                <div className="bg-[#e9e9e9] h-[38px] ml-[-5px] pt-[2px] pb-[2px]">
                                  {" "}
                                  <h1 className="mt-[-15px] h-[20px]">
                                    1 PCS=
                                  </h1>
                                </div>
                              }
                              suffix={
                                <div className="bg-[#e9e9e9] h-[38px] mr-[-5px] pr-[4px] pl-[4px]">
                                  {" "}
                                  <h1 className="mt-[-15px] h-[20px]">Unit</h1>
                                </div>
                              }
                              type="text"
                              className="item-stock"
                              placeholder="Enter Conversion Rate"
                            />
                          </Col>
                          <div
                            onClick={() => setAlternativeUnit(false)}
                            className="cursor-pointer ml-5 mr-2 mb-2 text-[#1677ff]"
                          >
                            <CloseOutlined className="mr-2" />
                            Remove Alternative Unit
                          </div>
                        </Row>
                      ) : (
                        <div
                          onClick={() => setAlternativeUnit(true)}
                          className="pointer-events-none opacity-1 cursor-pointer mt-2 mr-2 mb-2 text-[#afafaf]"
                          // className="pointer-events-none opacity-1 cursor-pointer mt-2 mr-2 mb-2 text-[#1677ff]"
                        >
                          <PlusOutlined className="mr-2" /> Alternative Unit
                        </div>
                      )}
                    </Col>
                  </Row>
                  <Row className="mt-3">
                    <Col span={12} className="pr-4">
                      <Typography
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-[#667085] mb-1 flex"
                      >
                        Opening Stock
                      </Typography>

                      <Input
                        name="stocksOpenings"
                        value={itemDetailsData.stocksOpenings}
                        onChange={(e) => handleItemChange(e)}
                        // suffix={
                        //   <div className="p-[6px] bg-[lightgray] mr-[-11px] rounded-r-2">
                        //     PCS
                        //   </div>
                        // }
                        addonAfter="PCS"
                        type="text"
                        className="pr-[12px] h-[40px] pl-1 mt-1 pt-0 pb-0"
                        placeholder="ex: 150PCS"
                      />
                    </Col>
                    <Col span={12} className="pr-4">
                      <Typography
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-[#667085] mb-1 flex"
                      >
                        As of Date
                      </Typography>

                      <DatePicker
                        selected={asOfDate}
                        className={
                          media == "sm"
                            ? "rounded-md border border-1 h-[40px] w-[110%] mt-1 mb-2 pl-2"
                            : media == "xs"
                            ? "rounded-md border border-1 h-[40px] w-[125%] mt-1 mb-2 pl-2"
                            : media == "xl" || media == "xxl" || media == "lg"
                            ? "rounded-md border border-1 h-[40px] w-[135%] mt-1 mb-2 pl-2"
                            : "rounded-md border border-1 h-[40px] w-[125%] pl-2"
                        }
                        toggleCalendarOnIconClick={true}
                        icon={
                          <BiCalendar
                            //   size={30}

                            className={
                              media == "sm"
                                ? "top-[5px] text-[16px] right-[-133px] text-[#9e9e9e]"
                                : media == "xs"
                                ? "top-[5px] text-[16px] right-[-30px] text-[#9e9e9e]"
                                : media == "xl" ||
                                  media == "xxl" ||
                                  media == "lg"
                                ? "top-[7px] text-[16px] right-[-61px] text-[#9e9e9e]"
                                : "top-[3px] text-[16px] right-[-30px] text-[#9e9e9e]"
                            }
                          />
                        }
                        placeholderText="Select Date"
                        showIcon
                        onChange={(date) => {
                          setAsOfDate(date);
                        }}
                      />
                    </Col>
                  </Row>

                  {lowStock === true ? (
                    <Row className="mt-4 bg-[#ededed] bg-[#ededed] pt-3 pb-3 rounded-md">
                      <Col span={24}>
                        <Row>
                          <Col span={13} className="pl-4 pr-8">
                            <Typography
                              style={{
                                fontFamily: "Poppins",
                              }}
                              className="text-[#667085] mb-1 flex"
                            >
                              Low Stock Quantity
                            </Typography>

                            <Input
                              name="lowStockQuantity"
                              value={itemDetailsData.lowStockQuantity}
                              onChange={(e) => handleItemChange(e)}
                              addonAfter="PCS"
                              type="text"
                              className="item-stock"
                              placeholder="Enter Low Stock Quantity"
                            />
                          </Col>
                        </Row>
                        <div
                          onClick={() => setLowStock(false)}
                          className="cursor-pointer mt-2 ml-4 mb-2 text-[#1677ff]"
                        >
                          <CloseOutlined className="mr-2" />
                          Remove Low stock quantity warning
                        </div>
                      </Col>
                    </Row>
                  ) : (
                    <div
                      onClick={() => setLowStock(true)}
                      className="cursor-pointer mt-2 mr-2 mb-2 text-[#1677ff]"
                    >
                      <PlusOutlined className="mr-2" />
                      Enable Low stock quantity warning
                    </div>
                  )}
                  <Row>
                    <Col span={24} className="mt-4">
                      <Typography
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-[#667085] mb-1 flex"
                      >
                        Description
                      </Typography>

                      <Input.TextArea
                        name="description"
                        value={itemDetailsData.description}
                        onChange={(e) => handleItemChange(e)}
                        type="text"
                        className="h-[70px]"
                        placeholder="Enter Description"
                      />
                    </Col>
                  </Row>
                  <Row className="mt-2 mb-2">
                    <Col span={24} className="p-2 mt-4">
                      <Dragger
                        onChange={onChange}
                        {...draggerProps}
                        // onPreview={true}
                      >
                        <p className="ant-upload-drag-icon">
                          <CloudUploadOutlined />
                        </p>
                        <p className="ant-upload-text">
                          Click or drag file to this area to upload
                        </p>
                        <p className="ant-upload-hint">
                          Support for a single or bulk upload. Strictly
                          prohibited from uploading company data or other banned
                          files.
                        </p>
                      </Dragger>
                      {/* <div className="flex">
                          <CloudUploadOutlined className="text-[26px]" />

                          <div className="ml-2">
                            <h1 className="mt-1 mb-1 text-[14px] font-semibold">
                              {" "}
                              Please select or drag and drop files.
                            </h1>
                            <p className="text-[12px]">
                              {" "}
                              Maximum of 5 images in PNG or JPEG, file size no
                              more than 5 MB
                            </p>
                          </div>
                        </div>
                        

                       
                        <div className="rounded-md cursor-pointer mt-1 h-[40px] font-semibold bg-[#e7f4fd] pt-2 pb-2 pr-6 pl-6 hover:border hover:border-blue-500 text-[#0c8ce9]">
                          <Upload
                            action="https://660d2bd96ddfa2943b33731c.mockapi.io/api/upload"
                            listType="picture"
                            className=""
                            // maxCount={1}
                            fileList={fileList}
                            onChange={onChange}
                          >
                            {fileList.length < 3 && "+ Select File"}
                          </Upload>
                          
                        </div> */}
                    </Col>
                  </Row>
                </Col>
              ) : menuSelected === "Other Details" ? (
                <Col
                  // style={{
                  //   pointerEvents: !isEmpty(updatedData) ? "none" : "",
                  //   opacity: !isEmpty(updatedData) ? 2 : "",
                  // }}
                  span={24}
                >
                  <Row>
                    <Col span={12} className="pr-4">
                      <Typography
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-[#667085] mb-1 flex"
                      >
                        SAC Code
                      </Typography>

                      <Input
                        name="sacCode"
                        value={itemDetailsData.sacCode}
                        onChange={(e) => handleItemChange(e)}
                        type="text"
                        className="p-2"
                        placeholder="Enter SAC Code"
                      />
                      {/* <p className="text-start text-[red] mt-2 mb-3">
                        {itemType === "Service"
                          ? simpleValidator.current.message(
                              "sacCode",
                              itemDetailsData.sacCode,
                              "required"
                            )
                          : ""}
                      </p> */}
                    </Col>
                    <Col span={24} className="mt-4">
                      <Typography
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-[#667085] mb-1 flex"
                      >
                        Description
                      </Typography>

                      <Input.TextArea
                        name="serviceDescription"
                        value={itemDetailsData.serviceDescription}
                        onChange={(e) => handleItemChange(e)}
                        type="text"
                        className="h-[120px] p-4"
                        placeholder="Enter Description"
                      />
                    </Col>
                  </Row>
                </Col>
              ) : (
                <Col span={24}>
                  <Row
                    style={{
                      fontFamily: "Poppins",
                    }}
                    className="mt-3"
                  >
                    <Col span={12} className="pr-4">
                      <Typography
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-[#667085] mb-1 flex"
                      >
                        {" "}
                        Item Type
                        <p className="text-[red] text-[12px] ml-1">*</p>
                      </Typography>
                      <Radio.Group
                        className="flex"
                        value={itemType}
                        onChange={(e) => setItemType(e.target.value)}
                      >
                        <div className="flex">
                          <Typography
                            style={{
                              fontFamily: "Poppins",
                            }}
                            className="mb-1 mr-2"
                          >
                            Product
                          </Typography>
                          <Radio value={"Product"}></Radio>
                        </div>
                        <div className="flex ml-[20px]">
                          <Typography
                            style={{
                              fontFamily: "Poppins",
                            }}
                            className="mb-1 mr-2"
                          >
                            Service
                          </Typography>
                          <Radio value={"Service"}></Radio>
                        </div>
                      </Radio.Group>
                      <p className="text-start text-[red] mt-2 mb-3">
                        {simpleValidator.current.message(
                          "itemType",
                          itemType,
                          "required"
                        )}
                      </p>
                    </Col>
                    <Col
                      // style={{
                      //   pointerEvents: !isEmpty(updatedData) ? "none" : "",
                      //   opacity: !isEmpty(updatedData) ? 2 : "",
                      // }}
                      span={12}
                      className="pr-4"
                    >
                      <Typography
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-[#667085] mb-1"
                      >
                        Category
                      </Typography>
                      <Select
                        allowClear
                        style={{
                          width: 250,
                          height: 40,
                        }}
                        value={itemCategory}
                        onChange={(newValue, option) => {
                          if (!newValue) {
                            setItemCategory(undefined);
                          } else {
                            setItemCategory({
                              label: option?.label,
                              value: newValue,
                            });
                          }
                        }}
                        // onChange={(e, options) =>
                        //   setItemCategory({
                        //     label: options.label,
                        //     value: e,
                        //   })
                        // }
                        suffixIcon={<SearchOutlined className="text-[12px]" />}
                        // onSearch={true}
                        placeholder="Select Categories"
                        showSearch
                        optionFilterProp="label"
                        filterOption={(input, option) =>
                          // console.log(option, "options")
                          // console.log(input, "inputs")
                          (option?.label ?? "")
                            .toLowerCase()
                            .includes(input.toLowerCase())
                        }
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
                                icon={<PlusOutlined />}
                                // onClick={() => {
                                //   setCategoryAdditionalFields(false);
                                //   setItemCategoryModal(true);
                                // }}
                                onClick={() => setAddCategoryModal(true)}
                              >
                                Add Category
                              </Button>
                            </div>
                          </>
                        )}
                        options={categoryOptions}
                      />
                      <p className="text-start text-[red] mt-2 mb-3">
                        {simpleValidator.current.message(
                          "itemCategory",
                          itemCategory && itemCategory.value,
                          "required"
                        )}
                      </p>
                    </Col>
                  </Row>
                  <Row className="mt-3">
                    {/* <Col span={12} className="pr-4">
                      <Typography
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-[#667085] mb-1 flex"
                      >
                        {" "}
                        Brand
                        <p className="text-[red] text-[12px] ml-1">*</p>
                      </Typography>

                      <Select
                        style={{
                          width: 250,
                          height: 40,
                        }}
                        value={brandList}
                        onChange={(e) => setBrandList(e)}
                        // suffixIcon={<SearchOutlined className="text-[12px]" />}
                        onSearch={true}
                        placeholder="Select Brand"
                        dropdownRender={(menu) => (
                          <>
                            {menu}
                            <Divider
                              style={{
                                margin: "8px 0",
                              }}
                            />
                            
                          </>
                        )}
                        options={brandOptions}
                      />
                      <p className="text-start text-[red] mt-2 mb-3">
                        {simpleValidator.current.message(
                          "brandList",
                          brandList,
                          "required"
                        )}
                      </p>
                    </Col> */}
                    <Col span={12} className="pr-4">
                      <Typography
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-[#667085] mb-1 flex"
                      >
                        {" "}
                        Item Name
                        <p className="text-[red] text-[12px] ml-1">*</p>
                      </Typography>

                      <Input
                        placeholder={
                          itemType !== "Service"
                            ? "ex: Biscuits"
                            : "ex: Phone service"
                        }
                        className="p-2"
                        name="itemName"
                        value={itemDetailsData.itemName}
                        onChange={(e) => handleItemChange(e)}
                      />
                      <p className="text-start text-[red] mt-2 mb-3">
                        {simpleValidator.current.message(
                          "itemName",
                          itemDetailsData.itemName,
                          "required"
                        )}
                      </p>
                    </Col>
                    <Col
                      // style={{
                      //   pointerEvents: !isEmpty(updatedData) ? "none" : "",
                      //   opacity: !isEmpty(updatedData) ? 2 : "",
                      // }}
                      span={12}
                      className="pr-4"
                    >
                      <div className="flex justify-between flex mt-10">
                        <Typography
                          style={{
                            fontFamily: "Poppins",
                          }}
                          className="text-[#a79f9f] mb-1 mr-2"
                          // className="text-[#667085] mb-1 mr-2"
                        >
                          {" "}
                          Show Item in Online Store
                        </Typography>
                        <Switch
                          disabled
                          value={showOnlineStore}
                          onChange={(checked) => setShowOnlineStore(checked)}
                        />
                      </div>
                    </Col>
                  </Row>
                  <Row
                    // style={{
                    //   pointerEvents: !isEmpty(updatedData) ? "none" : "",
                    //   opacity: !isEmpty(updatedData) ? 2 : "",
                    // }}
                    className="mt-3"
                  >
                    <Col span={12} className="pr-4">
                      <Typography
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-[#667085] mb-[-4px] flex"
                      >
                        {" "}
                        Sales Price{" "}
                        <p className="text-[red] text-[12px] ml-1">*</p>
                      </Typography>

                      <Input
                        name="salesPrice"
                        value={itemDetailsData.salesPrice}
                        onChange={(e) => handleItemChange(e)}
                        addonAfter={
                          <Select
                            value={salesPriceMode}
                            onChange={(e, options) =>
                              setSalesPriceMode({
                                label: options.label,
                                value: e,
                              })
                            }
                            // defaultValue={"With Tax"}
                            style={{
                              width: 130,
                              height: 40,
                            }}
                            options={[
                              {
                                label: "With Tax",
                                value: "With Tax",
                              },

                              {
                                label: "Without Tax",
                                value: "Without Tax",
                              },
                            ]}
                          />
                        }
                        type="text"
                        prefix={"₹ "}
                        placeholder="ex: ₹100"
                        style={{
                          padding: "5px",
                        }}
                      />
                      <p className="text-start text-[red] mt-2 mb-3">
                        {simpleValidator.current.message(
                          "salesPrice",
                          itemDetailsData.salesPrice,
                          "required"
                        )}
                      </p>
                    </Col>
                    <Col span={12} className="pr-4">
                      <Typography
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-[#667085] mb-[10px]"
                      >
                        GST Tax Rate(%)
                      </Typography>
                      <Select
                        allowClear
                        placeholder="Select Tax"
                        className="h-[35px] w-[100%]"
                        value={gstRate}
                        // onChange={(e, options) =>
                        //   setGstRate({ value: e, label: options.label })
                        // }
                        onChange={(newValue, option) => {
                          if (!newValue) {
                            setGstRate(undefined);
                          } else {
                            setGstRate({
                              label: option?.label,
                              value: newValue,
                            });
                          }
                        }}
                        showSearch
                        optionFilterProp="label"
                        filterOption={(input, option) =>
                          // console.log(option, "options")
                          // console.log(input, "inputs")
                          (option?.label ?? "")
                            .toLowerCase()
                            .includes(input.toLowerCase())
                        }
                        options={
                          recordsMetaData
                            ? recordsMetaData.gstPercentageOptions
                            : []
                        }
                      />
                    </Col>
                  </Row>
                  <Row className="mt-3">
                    <Col span={12} className="pr-4">
                      <Typography
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-[#667085] mb-[10px]"
                      >
                        Measuring Unit
                      </Typography>
                      <Select
                        allowClear
                        placeholder="Select Unit"
                        className="h-[35px] w-[100%]"
                        value={measuringUnit}
                        onChange={(e) => setMeasuringUnit(e)}
                        showSearch
                        optionFilterProp="label"
                        filterOption={(input, option) =>
                          // console.log(option, "options")
                          // console.log(input, "inputs")
                          (option?.label ?? "")
                            .toLowerCase()
                            .includes(input.toLowerCase())
                        }
                        options={
                          recordsMetaData ? recordsMetaData.unitOptions : []
                        }
                      />
                      {/* {recordsMetaData &&
                          recordsMetaData.unitOptions.map((unit) => (
                            <Option key={unit} value={unit}>
                              {unit}
                            </Option>
                          ))}
                      </Select> */}
                    </Col>
                    {itemType !== "Service" ? (
                      <Col span={12} className="pr-4">
                        <Typography
                          style={{
                            fontFamily: "Poppins",
                          }}
                          className="text-[#667085] mb-[4px] flex"
                        >
                          {" "}
                          Opening Stock{" "}
                          {/* <p className="text-[red] text-[12px] ml-1">*</p> */}
                        </Typography>

                        <Input
                          name="openingStocks"
                          value={itemDetailsData.openingStocks}
                          onChange={(e) => handleItemChange(e)}
                          addonAfter={"PCS"}
                          type="text"
                          className="item-stock h-[40px]"
                          placeholder="ex: 150PCS"
                        />
                        {/* <p className="text-start text-[red] mt-2 mb-3">
                          {itemType === "Product"
                            ? simpleValidator.current.message(
                                "openingStocks",
                                itemDetailsData.openingStocks,
                                "required"
                              )
                            : ""}
                        </p> */}
                      </Col>
                    ) : (
                      <Col span={12} className="pr-4">
                        <Typography
                          style={{
                            fontFamily: "Poppins",
                          }}
                          className="text-[#667085] mb-1 flex"
                        >
                          {" "}
                          Service Code
                        </Typography>

                        <Input
                          name="serviceCode"
                          value={itemDetailsData.serviceCode}
                          onChange={(e) => handleItemChange(e)}
                          // addonAfter={"PCS"}
                          type="text"
                          className="p-2"
                          placeholder="Enter Service Code"
                        />
                        {/* <p className="text-start text-[red] mt-2 mb-3">
                          {itemType === "Service"
                            ? simpleValidator.current.message(
                                "serviceCode",
                                itemDetailsData.serviceCode,
                                "required"
                              )
                            : ""}
                        </p> */}
                      </Col>
                    )}
                  </Row>
                  {itemType !== "Service" ? (
                    <Row
                      // style={{
                      //   pointerEvents: !isEmpty(updatedData) ? "none" : "",
                      //   opacity: !isEmpty(updatedData) ? 2 : "",
                      // }}
                      className="mt-2 bg-[lightgray] rounded-md"
                    >
                      {/* <Col span={12} className="pl-4 pr-4 mt-[-25px]">
                        <div
                          
                          className="flex mb-3 p-2 ml-1  rounded-md bg-[#ffffff] justify-between flex mt-10"
                        >
                          <div className="flex">
                            <Typography
                              style={{
                                fontFamily: "Poppins",
                              }}
                              className="text-[#667085] mb-1 mr-2"
                            >
                              {" "}
                              Enable Batching
                            </Typography>
                            <Tooltip
                              title="Manage stock batch-wise to keep track of different prices, expiry dates, and manufacturing dates"
                              placement="top"
                            >
                              <InfoCircleOutlined />{" "}
                            </Tooltip>
                          </div>
                          <Switch
                            value={batching}
                            onChange={(checked) => {
                              if (checked === true) {
                                setMenuSelected("Batch Details");
                              }
                              setBatching(checked);
                            }}
                            disabled={serialisation === true ? true : false}
                          />
                        </div>
                      </Col> */}
                      {/* <Col span={12} className="pr-4 mt-[-25px]">
                        <div
                          
                          className="flex  mb-3 p-2 rounded-md mr-1  bg-[#ffffff]  justify-between flex mt-10"
                        >
                          <div className="flex">
                            <Typography
                              style={{
                                fontFamily: "Poppins",
                              }}
                              className="text-[#667085] mb-1 mr-2"
                            >
                              {" "}
                              Enable Serialization
                            </Typography>
                            <Tooltip
                              title="Assign Serial Numbers/IMEI to track individual pieces of stock."
                              placement="topLeft"
                            >
                              <InfoCircleOutlined />{" "}
                            </Tooltip>
                          </div>
                          <Switch
                            value={serialisation}
                            disabled={batching === true ? true : false}
                            onChange={(checked) => {
                              if (checked === true) {
                                setMenuSelected("Serialisation");
                              }
                              setSerialisation(checked);
                            }}
                          />
                        </div>
                      </Col> */}
                    </Row>
                  ) : (
                    ""
                  )}
                </Col>
              )}
            </Col>
          </Row>
        </Col>
        <Modal
          open={itemSettings}
          title="Add Custom Fields"
          onOk={() => setItemSettings(false)}
          closeIcon
          maskClosable={false}
          okText={"Save"}
          // okButtonProps={{
          //   disabled: customFieldsData.length > 0 ? false : true,
          // }}
          width={550}
          className="mt-[-90px]"
          style={{
            fontFamily: "Poppins",
          }}
          onCancel={() => setItemSettings(false)}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              <CancelBtn />
              <OkBtn />
            </>
          )}
        >
          <Divider style={{ width: "110%", marginLeft: "-24px" }} />
          <div className="mb-1 flex justify-between mt-[-15px] mb-[-13px]">
            <h1 className="mt-2">Stock Value Calculation</h1>
            <Select
              style={{
                width: 170,
                height: 40,
              }}
              value={stockValue}
              onChange={(e) => setStockValue(e)}
              placeholder=""
              options={[
                {
                  label: "Purchase Price",
                  value: "Purchase Price",
                },
                {
                  label: "Sales Price",
                  value: "Sales Price",
                },
              ]}
            />
          </div>
          <Divider style={{ width: "110%", marginLeft: "-24px" }} />
          <div className="mt-[-15px] flex justify-between">
            <div>
              <h1 className="text-[14px] font-semibold">
                Enable Item Batching & Expiry
              </h1>
              <p className="mt-1 text-[12px]">
                Keep track of multiple prices, expiry and manufacturing dates
              </p>
            </div>
            <Switch
              className="mt-3"
              value={itemBatching}
              onChange={(checked) => setItemBatching(checked)}
            />
          </div>
          {itemBatching === true ? (
            <>
              <div className="mt-[10px] mb-[-13px] flex justify-between">
                <h1 className="text-[14px] font-semibold">
                  Alert Before Expiry
                </h1>
                <Switch
                  className="mt-3"
                  value={beforeExpiry}
                  onChange={(checked) => setBeforeExpiry(checked)}
                />
              </div>
              {beforeExpiry === true ? (
                <div className="mt-[25px] mb-[-13px] flex justify-between">
                  <p className="mt-1 text-[12px]">
                    We will notify you the below selected days before your batch
                    expires
                  </p>
                  <Select
                    style={{
                      width: 120,
                      height: 35,
                      fontFamily: "Poppins ",
                    }}
                    value={validity}
                    onChange={(e) => setValidity(e)}
                    placeholder=""
                    suffixIcon={<p className="font-semibold">Days</p>}
                    options={[
                      {
                        label: "30 Days",
                        value: "30 Days",
                      },
                      {
                        label: "60 Days",
                        value: "60 Days",
                      },
                      {
                        label: "90 Days",
                        value: "90 Days",
                      },
                    ]}
                  />
                </div>
              ) : (
                ""
              )}
            </>
          ) : (
            ""
          )}

          <Divider style={{ width: "110%", marginLeft: "-24px" }} />
          <div className="mb-[-13px] flex justify-between">
            <div>
              <h1 className="text-[14px] font-semibold">
                Enable Serial Number/IMEI
              </h1>
              <p className="mt-1 text-[12px]">
                Manage your items by Serial Number or IMEI and track them easily
              </p>
            </div>
            <Switch
              className="mt-3"
              value={serialNumber}
              onChange={(checked) => setSerialNumber(checked)}
            />
          </div>
          {serialNumber === true ? (
            <div className="mt-[10px]">
              <Typography
                style={{
                  fontFamily: "Poppins",
                }}
                className="mt-1 text-[#667085] mb-1"
              >
                Field Name
              </Typography>
              <Input
                name="serialNumberFields"
                value={serialNumberFields}
                onChange={(e) => setSerialNumberFields(e.target.value)}
                placeholder="Enter a serial number"
                className="p-3 mt-[10px] w-[50%]"
              />
              <p className="mt-1 text-[12px]">
                Choose a custom field name like IMEI Number, Model Number, Part
                Number etc. for adding the serial numbers.
              </p>
            </div>
          ) : (
            ""
          )}

          <Divider style={{ width: "110%", marginLeft: "-24px" }} />
          <div className="mt-[-15px] mb-[-13px] flex justify-between">
            <h1 className="text-[14px] font-semibold">MRP</h1>
            <Switch className="mt-3" />
          </div>
          <Divider style={{ width: "110%", marginLeft: "-24px" }} />
          <div className="mt-[-15px] mb-[-13px] flex justify-between">
            <h1 className="text-[14px] font-semibold">Wholesale Price</h1>
            <Switch className="mt-3" />
          </div>
          <Divider style={{ width: "110%", marginLeft: "-24px" }} />
          <div className="mt-[-15px] mb-[-13px]">
            {customFieldsData.map((data, index) => {
              return (
                <div key={index} className="mb-2">
                  <div className="flex justify-between mb-[10px]">
                    <h1>{data.fieldName}</h1>
                    <p
                      onClick={() => removeCustomFields(index)}
                      type="primary"
                      className="ml-3 p-2 text-[red] cursor-pointer"
                      size={"large"}
                    >
                      Delete
                    </p>{" "}
                  </div>
                </div>
              );
            })}
          </div>
          <Divider
            style={{ borderWidth: "0.2px", width: "110%", marginLeft: "-24px" }}
          />
          <Row
            style={{
              fontFamily: "Poppins",
            }}
            onClick={() => setCustomFields(true)}
            className="w-[100%] mt-2 bg-gray-50 p-2 pl-5 pr-5 mt-3 mb-3"
          >
            <h1 className="cursor-pointer text-[14px] text-[#084d7b] font-semibold">
              {" "}
              <PlusOutlined /> Add Custom Field
            </h1>
          </Row>
          <Divider
            style={{ borderWidth: "0.2px", width: "110%", marginLeft: "-24px" }}
          />
        </Modal>
        <Modal
          open={customFields}
          title="Add Custom Fields"
          onOk={handleOk}
          closeIcon
          maskClosable={false}
          okText={"Save"}
          okButtonProps={{
            disabled: customFieldsData.length > 0 ? false : true,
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
          <div className="w-[110%] ml-[-23.5px] mt-[-24px] mb-4">
            <Image src={customModalLogo} />
          </div>
          <div>
            <Typography
              style={{
                fontFamily: "Poppins",
              }}
              className="text-[#667085] mb-2"
            >
              Field Name
            </Typography>
            {customFieldsData.map((data, index) => {
              return (
                <div key={index} className="mb-2">
                  <div className="flex justify-between mb-[10px]">
                    <Input
                      name="fieldName"
                      value={data.fieldName}
                      placeholder="Enter Custom Field name"
                      className="w-[90%]"
                      addonAfter={
                        <>
                          {invoiceShow === true ? (
                            <Tooltip
                              title="Visible in Invoice"
                              placement="left"
                            >
                              <EyeFilled
                                onClick={() => setInvoiceShow(false)}
                              />
                            </Tooltip>
                          ) : (
                            <Tooltip title="Hidden in Invoice" placement="left">
                              <EyeInvisibleFilled
                                onClick={() => setInvoiceShow(true)}
                              />
                            </Tooltip>
                          )}
                        </>
                      }
                      onChange={(e) =>
                        handleCustomFieldsChange(e, "fieldName", index)
                      }
                    />
                    <DeleteOutlined
                      onClick={() => removeCustomFields(index)}
                      type="primary"
                      className="ml-3 border rounded-md p-2 text-[red] cursor-pointer"
                      size={"large"}
                    />{" "}
                  </div>
                </div>
              );
            })}
          </div>
          {/* ) : (
            ""
          )} */}

          <Row
            onClick={() => addCustomFields()}
            className="w-[100%] mt-2 bg-gray-50 p-2 border border-dashed border-blue-400 pl-5 pr-5 mt-3 mb-3"
          >
            <h1 className="cursor-pointer text-[14px] text-[#084d7b] font-semibold">
              {" "}
              <PlusOutlined /> Add Custom Field
            </h1>
          </Row>
          <Divider
            style={{ borderWidth: "0.2px", width: "110%", marginLeft: "-24px" }}
          />
        </Modal>
        <Divider
          style={{
            borderWidth: "0.2px",
            width: "105.9%",
            marginLeft: "-24px",
          }}
        />
      </Modal>

      {/* Category modal */}
      {/* <Modal
        open={addCategoryModal}
        title="Add / Manage Category"
        onOk={() => setAddCategoryModal(false)}
        closeIcon
        maskClosable={false}
        okText="Save"
        width={600}
        className="mt-[-70px]"
        onCancel={() => setAddCategoryModal(false)}
        footer={(_, { OkBtn, CancelBtn }) => (
          <div style={{ display: "none" }}>
            <CancelBtn />
            <OkBtn />
          </div>
        )}
      > */}
      <Modal
        open={addCategoryModal}
        title={
          <div className="flex items-center">
            <span>Add / Manage Category</span>
            <div
              onClick={() => {
                setCategoryAdditionalFields(false);
                setItemCategoryModal(true);
              }}
              style={{ fontFamily: "Poppins" }}
              className="cursor-pointer ml-2 rounded-md text-center px-3 py-1 border border-dashed border-blue-400 border-2 text-blue-400 text-[12px]"
            >
              + New Item Category
            </div>
          </div>
        }
        onOk={() => setAddCategoryModal(false)}
        closeIcon
        maskClosable={false}
        okText="Save"
        width={600}
        className="mt-[-70px]"
        onCancel={() => setAddCategoryModal(false)}
        footer={(_, { OkBtn, CancelBtn }) => (
          <div style={{ display: "none" }}>
            <CancelBtn />
            <OkBtn />
          </div>
        )}
      >
        <Divider
          style={{ borderWidth: "0.2px", width: "108%", marginLeft: "-24px" }}
        />
        <div
          style={{
            maxHeight: "425px",
            overflowY: "auto",
            overflowX: "hidden",
            paddingRight: "4px",
          }}
        >
          <Col span={24} className="mt-5">
            {categoryOptions.map((data, index) => (
              <div key={index}>
                <div className="mb-2 mt-6 flex justify-between">
                  <h1
                    style={{
                      fontFamily: "Poppins",
                      fontSize: "12px",
                    }}
                  >
                    {data.label}
                  </h1>
                  <div className="flex">
                    <div
                      // onClick={() => {
                      //   setCategoryAdditionalFields(true);
                      //   setNewItemMode("Edit");
                      //   setItemCategory({
                      //     ...categoryName,
                      //     categoryName: data.label,
                      //     _id: data.value,
                      //   });
                      // }}
                      onClick={() => {
                        setCategoryAdditionalFields(true);
                        setNewItemMode("Edit");
                        setItemCategory({
                          ...categoryName,
                          categoryName: data.label,
                          _id: data.value,
                        });
                        setItemCategoryModal(true);
                      }}
                      className="text-[12px] flex border mb-2 rounded-md p-2 cursor-pointer"
                    >
                      <EditOutlined className="text-[16px] mr-2" />
                      Edit
                    </div>
                    <div
                      onClick={() => {
                        setDeleteCategory(true);
                        setItemCategory({
                          ...categoryName,
                          _id: data.value,
                        });
                      }}
                      className="text-[12px] ml-2 border mb-2 rounded-md p-2 cursor-pointer"
                    >
                      <DeleteOutlined className="text-[16px] text-[#dc3545]" />
                    </div>
                  </div>
                </div>
                <Divider
                  style={{
                    width: "109%",
                    marginTop: "-5px",
                    marginBottom: "-5px",
                    marginLeft: "-24px",
                  }}
                />
              </div>
            ))}
          </Col>

          <Col span={24} className="mt-5">
            <div
              onClick={() => {
                setCategoryAdditionalFields(false);
                setItemCategoryModal(true);
              }}
              style={{ fontFamily: "Poppins" }}
              className="cursor-pointer w-[100%] rounded-md text-center p-2 border border-dashed border-blue-400 border-2 text-blue-400 mb-2"
            >
              + New Item Category
            </div>
          </Col>
        </div>
      </Modal>

      {/* New category modal */}
      {/* <Modal
        open={itemCategoryModal}
        title={"Create Category"}
        onOk={() => {
          createCategory();
        }}
        closeIcon
        maskClosable={false}
        okButtonProps={{
          disabled: isCategoryButtonDisabled ? true : false,
        }}
        okText={"Save"}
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
            {categoryValidations === true
              ? "category name field is required"
              : ""}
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
      </Modal> */}

      <Modal
        open={itemCategoryModal}
        title={
          newItemMode === "Edit"
            ? `Edit ${categoryName}`
            : "Create New Category"
        }
        // onOk={() => {
        //   createCategory();
        // }}
        onOk={newItemMode === "Edit" ? updateCategoryApi : createCategory}
        closeIcon
        maskClosable={false}
        okButtonProps={{
          disabled: isCategoryButtonDisabled ? true : false,
        }}
        okText={"Save"}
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
            {categoryValidations === true
              ? "category name field is required"
              : ""}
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

      {/*Delete modal */}

      <Modal
        open={deleteCategory}
        onOk={() => deleteCategoryApi()}
        closeIcon
        maskClosable={false}
        rootClassName="p-15 h-[300px]"
        okText={"Yes, Delete"}
        cancelText={"Cancel"}
        okButtonProps={{
          disabled: isDeleteButtonDisabled ? true : false,
        }}
        okType="danger"
        onCancel={() => setDeleteCategory(false)}
        footer={(_, { OkBtn, CancelBtn }) => (
          <div className="text-center flex justify-center">
            <CancelBtn />
            <div className="ml-2">
              <OkBtn />
            </div>
          </div>
        )}
        width={450}
      >
        <div className="text-center p-3 w-[100%]">
          <DeleteOutlined className="mb-2 text-center text-[#dc3545] font-bold text-[44px]" />
          <h1
            style={{
              fontFamily: "Poppins",
            }}
            className="text-center text-[18px] font-bold"
          >
            Delete Item Category?
          </h1>
          <p
            style={{
              fontFamily: "Poppins",
            }}
            className="text-center text-[14px] text-[#8b8b8b] mt-2"
          >
            Are you sure you want to delete this item category? Deleted category
            cannot be retrieved
          </p>
        </div>
      </Modal>

      {/* <Prompt
        when={!isEmpty(asOfDate)}
        message="Are you sure you want to leave?"
      /> */}
    </div>
  );
};

CreateItems.propTypes = {
  onSignin: PropTypes.any,
  itemCreated: PropTypes.any,
  updatedItemValues: PropTypes.any,
  itemType: PropTypes.any,
  menuDetails: PropTypes.any,
  recordsMetaData: PropTypes.any,
  modalOpen: PropTypes.any,
  mode: PropTypes.any,
  routeName: PropTypes.any,
  data: PropTypes.any,
  modalClose: PropTypes.func,
};

export default CreateItems;
