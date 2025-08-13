import bcrypt from "bcrypt";
import { storage } from "../storage";

export async function seedAdminUser() {
  try {
    // Check if admin already exists
    const existingAdmin = await storage.getUserByUsername("admin");
    if (existingAdmin) {
      console.log("Admin user already exists");
      return existingAdmin;
    }

    // Create default admin user
    const hashedPassword = await bcrypt.hash("admin123", 10);
    
    const adminUser = await storage.createUser({
      username: "admin",
      email: "admin@advocateaipro.com",
      password: hashedPassword,
      role: "admin",
      fullName: "System Administrator",
      phone: "+91-9999999999",
      crnNumber: null,
    });

    console.log("✅ Admin user created successfully:");
    console.log("  Username: admin");
    console.log("  Password: admin123");
    console.log("  Email: admin@advocateaipro.com");
    console.log("⚠️  Please change the default password after first login!");

    return adminUser;
  } catch (error) {
    console.error("❌ Failed to create admin user:", error);
    throw error;
  }
}

export async function seedDefaultTemplates() {
  try {
    const admin = await storage.getUserByUsername("admin");
    if (!admin) {
      throw new Error("Admin user not found");
    }

    const templates = [
      {
        name: "Property Sale Deed",
        description: "Legal document for property sale transactions",
        category: "property",
        content: `SALE DEED

This Sale Deed is executed on {{date}} between:

VENDOR: {{vendor_name}}, {{vendor_address}} (hereinafter called "the Vendor")

PURCHASER: {{purchaser_name}}, {{purchaser_address}} (hereinafter called "the Purchaser")

WHEREAS the Vendor is the absolute owner of the property described below:

PROPERTY DETAILS:
- Survey Number: {{survey_number}}
- Khata Number: {{khata_number}}
- Area: {{land_area}} acres
- Location: {{property_address}}
- District: {{district}}
- State: {{state}}

CONSIDERATION:
The Vendor hereby sells the above property to the Purchaser for a total consideration of Rs. {{sale_amount}} ({{amount_in_words}}).

STAMP DUTY & REGISTRATION:
- Stamp Duty: Rs. {{stamp_duty}}
- Registration Fee: Rs. {{registration_fee}}
- Total: Rs. {{total_amount}}

The Vendor hereby transfers all rights, title, and interest in the said property to the Purchaser.

IN WITNESS WHEREOF the parties have executed this deed on the date first mentioned above.

VENDOR                    PURCHASER
{{vendor_signature}}      {{purchaser_signature}}

WITNESSES:
1. {{witness_1_name}}     Signature: {{witness_1_signature}}
2. {{witness_2_name}}     Signature: {{witness_2_signature}}`,
        placeholders: [
          { key: "date", label: "Sale Date", type: "date", required: true },
          { key: "vendor_name", label: "Vendor Name", type: "text", required: true },
          { key: "vendor_address", label: "Vendor Address", type: "textarea", required: true },
          { key: "purchaser_name", label: "Purchaser Name", type: "text", required: true },
          { key: "purchaser_address", label: "Purchaser Address", type: "textarea", required: true },
          { key: "survey_number", label: "Survey Number", type: "text", required: true },
          { key: "khata_number", label: "Khata Number", type: "text", required: false },
          { key: "land_area", label: "Land Area (acres)", type: "number", required: true },
          { key: "property_address", label: "Property Address", type: "textarea", required: true },
          { key: "district", label: "District", type: "text", required: true },
          { key: "state", label: "State", type: "text", required: true },
          { key: "sale_amount", label: "Sale Amount", type: "number", required: true },
          { key: "amount_in_words", label: "Amount in Words", type: "text", required: true },
          { key: "stamp_duty", label: "Stamp Duty", type: "number", required: true },
          { key: "registration_fee", label: "Registration Fee", type: "number", required: true },
          { key: "total_amount", label: "Total Amount", type: "number", required: true }
        ],
        requiredDocuments: [
          "Aadhaar Card of Vendor",
          "Aadhaar Card of Purchaser", 
          "Property Documents",
          "Survey Settlement Records",
          "Revenue Records"
        ],
        language: "english",
        createdBy: admin.id
      },
      {
        name: "Rental Agreement",
        description: "Standard rental agreement for residential/commercial properties",
        category: "property",
        content: `RENTAL AGREEMENT

This Rental Agreement is made on {{date}} between:

LANDLORD: {{landlord_name}}, {{landlord_address}} (hereinafter called "the Landlord")

TENANT: {{tenant_name}}, {{tenant_address}} (hereinafter called "the Tenant")

PROPERTY DETAILS:
The Landlord agrees to rent the following property to the Tenant:
- Address: {{property_address}}
- Type: {{property_type}}
- Area: {{property_area}} sq ft

TERMS AND CONDITIONS:
1. RENT: Rs. {{monthly_rent}} per month
2. SECURITY DEPOSIT: Rs. {{security_deposit}}
3. TENURE: {{tenure_months}} months starting from {{start_date}}
4. ADVANCE NOTICE: {{notice_period}} days for termination

The Tenant agrees to:
- Pay rent on or before {{rent_due_date}} of each month
- Maintain the property in good condition
- Not sublet without written permission
- Pay electricity, water, and other utility bills

IN WITNESS WHEREOF the parties have signed this agreement.

LANDLORD                  TENANT
{{landlord_signature}}    {{tenant_signature}}

WITNESSES:
1. {{witness_1_name}}     Signature: {{witness_1_signature}}
2. {{witness_2_name}}     Signature: {{witness_2_signature}}`,
        placeholders: [
          { key: "date", label: "Agreement Date", type: "date", required: true },
          { key: "landlord_name", label: "Landlord Name", type: "text", required: true },
          { key: "landlord_address", label: "Landlord Address", type: "textarea", required: true },
          { key: "tenant_name", label: "Tenant Name", type: "text", required: true },
          { key: "tenant_address", label: "Tenant Address", type: "textarea", required: true },
          { key: "property_address", label: "Property Address", type: "textarea", required: true },
          { key: "property_type", label: "Property Type", type: "select", options: ["Residential", "Commercial"], required: true },
          { key: "property_area", label: "Property Area (sq ft)", type: "number", required: true },
          { key: "monthly_rent", label: "Monthly Rent", type: "number", required: true },
          { key: "security_deposit", label: "Security Deposit", type: "number", required: true },
          { key: "tenure_months", label: "Tenure (months)", type: "number", required: true },
          { key: "start_date", label: "Start Date", type: "date", required: true },
          { key: "notice_period", label: "Notice Period (days)", type: "number", required: true },
          { key: "rent_due_date", label: "Rent Due Date", type: "number", required: true }
        ],
        requiredDocuments: [
          "Aadhaar Card of Landlord",
          "Aadhaar Card of Tenant",
          "Property Documents",
          "Address Proof"
        ],
        language: "english",
        createdBy: admin.id
      },
      {
        name: "Power of Attorney",
        description: "General Power of Attorney document",
        category: "legal",
        content: `POWER OF ATTORNEY

KNOW ALL MEN BY THESE PRESENTS that I, {{principal_name}}, {{principal_address}} (hereinafter called "the Principal") do hereby constitute and appoint {{attorney_name}}, {{attorney_address}} (hereinafter called "the Attorney") as my true and lawful attorney to do and perform the following acts:

POWERS GRANTED:
{{powers_granted}}

SCOPE: {{scope_description}}

DURATION: This Power of Attorney shall remain in force from {{start_date}} to {{end_date}}.

REVOCATION: This Power of Attorney may be revoked by the Principal at any time by giving written notice.

IN WITNESS WHEREOF I have hereunto set my hand on {{date}}.

PRINCIPAL                 ATTORNEY
{{principal_signature}}   {{attorney_signature}}

WITNESSES:
1. {{witness_1_name}}     Signature: {{witness_1_signature}}
2. {{witness_2_name}}     Signature: {{witness_2_signature}}

NOTARY:
{{notary_name}}
Notary Public
Seal: {{notary_seal}}`,
        placeholders: [
          { key: "date", label: "Execution Date", type: "date", required: true },
          { key: "principal_name", label: "Principal Name", type: "text", required: true },
          { key: "principal_address", label: "Principal Address", type: "textarea", required: true },
          { key: "attorney_name", label: "Attorney Name", type: "text", required: true },
          { key: "attorney_address", label: "Attorney Address", type: "textarea", required: true },
          { key: "powers_granted", label: "Powers Granted", type: "textarea", required: true },
          { key: "scope_description", label: "Scope Description", type: "textarea", required: true },
          { key: "start_date", label: "Start Date", type: "date", required: true },
          { key: "end_date", label: "End Date", type: "date", required: true }
        ],
        requiredDocuments: [
          "Aadhaar Card of Principal",
          "Aadhaar Card of Attorney",
          "Address Proof",
          "Passport Size Photos"
        ],
        language: "english",
        createdBy: admin.id
      }
    ];

    for (const template of templates) {
      const existing = await storage.getTemplates();
      const templateExists = existing.some(t => t.name === template.name);
      
      if (!templateExists) {
        await storage.createTemplate(template);
        console.log(`✅ Created template: ${template.name}`);
      } else {
        console.log(`⚠️  Template already exists: ${template.name}`);
      }
    }

    console.log("✅ Default templates seeded successfully");
  } catch (error) {
    console.error("❌ Failed to seed templates:", error);
    throw error;
  }
}

export async function seedDefaultLocations() {
  try {
    const admin = await storage.getUserByUsername("admin");
    if (!admin) {
      throw new Error("Admin user not found");
    }

    const locations = [
      { state: "Karnataka", district: "Bangalore Urban", circleRate: "15000" },
      { state: "Karnataka", district: "Bangalore Rural", circleRate: "8000" },
      { state: "Karnataka", district: "Mysore", circleRate: "5000" },
      { state: "Maharashtra", district: "Mumbai", circleRate: "25000" },
      { state: "Maharashtra", district: "Pune", circleRate: "12000" },
      { state: "Tamil Nadu", district: "Chennai", circleRate: "18000" },
      { state: "Tamil Nadu", district: "Coimbatore", circleRate: "7000" },
      { state: "Delhi", district: "New Delhi", circleRate: "35000" },
      { state: "Gujarat", district: "Ahmedabad", circleRate: "9000" },
      { state: "Rajasthan", district: "Jaipur", circleRate: "6000" }
    ];

    for (const location of locations) {
      const existing = await storage.getLocations();
      const locationExists = existing.some(l => 
        l.state === location.state && l.district === location.district
      );

      if (!locationExists) {
        await storage.createLocation({
          ...location,
          updatedBy: admin.id
        });
        console.log(`✅ Created location: ${location.state} - ${location.district}`);
      } else {
        console.log(`⚠️  Location already exists: ${location.state} - ${location.district}`);
      }
    }

    console.log("✅ Default locations seeded successfully");
  } catch (error) {
    console.error("❌ Failed to seed locations:", error);
    throw error;
  }
}

export async function runSeeders() {
  try {
    console.log("🚀 Starting database seeding...");
    
    await seedAdminUser();
    await seedDefaultTemplates();
    await seedDefaultLocations();
    
    console.log("✅ All seeders completed successfully!");
    console.log("\n📝 Default Admin Credentials:");
    console.log("   Username: admin");
    console.log("   Password: admin123");
    console.log("   Access: http://localhost:5000/auth/admin-login");
    console.log("\n⚠️  IMPORTANT: Change the default password after first login!\n");
    
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    throw error;
  }
}