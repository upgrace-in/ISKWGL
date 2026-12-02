import hmacSHA256 from 'crypto-js/hmac-sha256';
import { NextResponse } from "next/server";
import crypto from "crypto"; // Native Node.js module
import { withApiLogging } from '@/app/lib/apiLogger';
import { randomUUID } from 'crypto';

// Your hashing function
function hmacDigest(msg, keyString) {
    const hmac = crypto.createHmac('sha256', keyString);
    hmac.update(msg);
    return hmac.digest('hex');
}

function generateUniqueOrderId() {
    // Generates a clean, highly unique order ID instantly without a database lookup
    const dateStr = new Date().toLocaleDateString('en-GB').replace(/\//g, '-');
    const uniqueSuffix = randomUUID().slice(0, 8);
    return `ORD_${dateStr}_${uniqueSuffix}`;
}

export const POST = withApiLogging(async function (req) {
    const crypto = require('crypto');

    let {amount} = await req.json();
    const orderId = await generateUniqueOrderId();

    const paydata = {
        "aggregatorID": "100000000478571",
        "amount": amount.toString(),
        "currencyCode": "356",
        "emailID": "abc@gmail.com",
        "merchantId": "100000000478572",
        "merchantRefNo": orderId,
        "requestType": "UPIQR",
    }

    const msg = "aggregatorIDamountcurrencyCodeemailIDmerchantIdmerchantRefNorequestType"

    const stringvalue = "100000000478571" + amount.toString() + "356" + "abc@gmail.com" + "100000000478572" + orderId + "UPIQR"

    const hashvalue = hmacDigest(stringvalue, '6ab59c07-fa70-4a8a-ba8d-c8bd6943d113');

    paydata["secureHash"] = hashvalue

    const url = "https://pgpay.icici.bank.in/pg/api/generateQR"

    const formData = new FormData();

    Object.entries(paydata).forEach(([key, value]) => {
        formData.append(key, value);
    });

    const response = await fetch(url, {
        method: 'POST',
        body: formData
    })
    const data = await response.json();

    console.log("Current Data:", data);

    return NextResponse.json(data, { status: response.status });

});