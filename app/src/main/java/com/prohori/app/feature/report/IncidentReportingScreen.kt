package com.prohori.app.feature.report

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * PROHORI Citizen Incident Reporting Screen
 * Allows responsible reporting of road hazards, fires, flooding, infrastructure damage,
 * and public safety concerns. All reports go through moderation before public publishing.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun IncidentReportingScreen(
    onBackClick: () -> Unit,
    onSubmitSuccess: () -> Unit
) {
    var isBangla by remember { mutableStateOf(true) }

    val categories = listOf(
        "Road Accident / Blockage",
        "Fire Incident",
        "Waterlogging / Flood",
        "Damaged Public Infrastructure",
        "Public Hazard / Fallen Tree",
        "Other Emergency"
    )

    var selectedCategory by remember { mutableStateOf(categories[0]) }
    var expandedCategoryDropdown by remember { mutableStateOf(false) }

    var title by remember { mutableStateOf("") }
    var description by remember { mutableStateOf("") }
    var division by remember { mutableStateOf("Dhaka") }
    var district by remember { mutableStateOf("Dhaka") }
    var landmark by remember { mutableStateOf("") }
    var agreedToConsent by remember { mutableStateOf(false) }
    var isSubmitting by remember { mutableStateOf(false) }
    var submissionSuccess by remember { mutableStateOf(false) }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        if (isBangla) "দায়িত্বশীল ঘটনা রিপোর্ট" else "Citizen Incident Reporting",
                        fontWeight = FontWeight.Bold
                    )
                },
                navigationIcon = {
                    IconButton(onClick = onBackClick) {
                        Icon(Icons.Default.ArrowBack, contentDescription = "Back")
                    }
                },
                actions = {
                    TextButton(onClick = { isBangla = !isBangla }) {
                        Text(
                            text = if (isBangla) "English" else "বাংলা",
                            color = MaterialTheme.colorScheme.primary,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            )
        }
    ) { paddingValues ->
        if (submissionSuccess) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(paddingValues)
                    .padding(24.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center
            ) {
                Icon(
                    imageVector = Icons.Default.CheckCircle,
                    contentDescription = null,
                    tint = Color(0xFF2E7D32),
                    modifier = Modifier.size(64.dp)
                )
                Spacer(modifier = Modifier.height(16.dp))
                Text(
                    text = if (isBangla) "রিপোর্ট সফলভাবে জমা হয়েছে" else "Incident Report Submitted",
                    style = MaterialTheme.typography.headlineSmall,
                    fontWeight = FontWeight.Bold
                )
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                    text = if (isBangla)
                        "তথ্যটি যাচাইয়ের জন্য মডারেশন টিমের কাছে পাঠানো হয়েছে। সত্যতা নিশ্চিতের পর জনস্বার্থে প্রকাশ করা হবে।"
                    else
                        "Your report has been queued for administrative moderation. Verified submissions will appear on public safety channels.",
                    fontSize = 13.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    lineHeight = 18.sp
                )
                Spacer(modifier = Modifier.height(24.dp))
                Button(
                    onClick = onSubmitSuccess,
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Text(if (isBangla) "মূলপাতায় ফিরুন" else "Return to Home")
                }
            }
        } else {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(paddingValues)
                    .padding(horizontal = 20.dp)
                    .verticalScroll(rememberScrollState()),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Spacer(modifier = Modifier.height(8.dp))

                // Citizen Guidance & Policy Note
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(containerColor = Color(0xFFFFF8E1))
                ) {
                    Row(
                        modifier = Modifier.padding(14.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            Icons.Default.Warning,
                            contentDescription = null,
                            tint = Color(0xFFF57F17),
                            modifier = Modifier.size(24.dp)
                        )
                        Spacer(modifier = Modifier.width(10.dp))
                        Text(
                            text = if (isBangla)
                                "ভুয়া বা অসত্য তথ্য প্রদান আইনত দণ্ডনীয়। সাধারণ নাগরিক সচেতনতার উদ্দেশ্যে কেবল প্রকৃত দুর্ঘটনা বা ঝুঁকি রিপোর্ট করুন।"
                            else
                                "Submissions are audited. Never submit false accusations or spam. Only report genuine civic hazards.",
                            fontSize = 12.sp,
                            color = Color(0xFF5D4037),
                            lineHeight = 16.sp
                        )
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

                // Incident Category Selector
                ExposedDropdownMenuBox(
                    expanded = expandedCategoryDropdown,
                    onExpandedChange = { expandedCategoryDropdown = !expandedCategoryDropdown },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    OutlinedTextField(
                        value = selectedCategory,
                        onValueChange = {},
                        readOnly = true,
                        label = { Text(if (isBangla) "ঘটনার ধরন" else "Incident Category") },
                        trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = expandedCategoryDropdown) },
                        modifier = Modifier
                            .menuAnchor()
                            .fillMaxWidth()
                    )
                    ExposedDropdownMenu(
                        expanded = expandedCategoryDropdown,
                        onDismissRequest = { expandedCategoryDropdown = false }
                    ) {
                        categories.forEach { cat ->
                            DropdownMenuItem(
                                text = { Text(cat) },
                                onClick = {
                                    selectedCategory = cat
                                    expandedCategoryDropdown = false
                                }
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(12.dp))

                OutlinedTextField(
                    value = title,
                    onValueChange = { title = it },
                    label = { Text(if (isBangla) "শিরোনাম / সংক্ষিপ্ত বিবরণ" else "Title / Short Summary") },
                    placeholder = { Text(if (isBangla) "যেমন: মিরপুর রোডে গাছ ভেঙে যান চলাচল বন্ধ" else "e.g., Road blocked by fallen tree on Mirpur Road") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )

                Spacer(modifier = Modifier.height(12.dp))

                OutlinedTextField(
                    value = description,
                    onValueChange = { description = it },
                    label = { Text(if (isBangla) "বিস্তারিত বিবরণ" else "Detailed Description") },
                    placeholder = { Text(if (isBangla) "পরিস্থিতি ও প্রয়োজনীয় সহায়তার বিবরণ লিখুন..." else "Provide details, impact, and urgent needs...") },
                    modifier = Modifier.fillMaxWidth(),
                    minLines = 3,
                    maxLines = 5
                )

                Spacer(modifier = Modifier.height(12.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    OutlinedTextField(
                        value = division,
                        onValueChange = { division = it },
                        label = { Text(if (isBangla) "বিভাগ" else "Division") },
                        modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = district,
                        onValueChange = { district = it },
                        label = { Text(if (isBangla) "জেলা" else "District") },
                        modifier = Modifier.weight(1f)
                    )
                }

                Spacer(modifier = Modifier.height(12.dp))

                OutlinedTextField(
                    value = landmark,
                    onValueChange = { landmark = it },
                    label = { Text(if (isBangla) "সুনির্দিষ্ট এলাকা বা ল্যান্ডমার্ক" else "Exact Landmark / Area") },
                    placeholder = { Text(if (isBangla) "যেমন: ধানমন্ডি ২৭ নম্বর সিগন্যালের কাছে" else "e.g., Near Dhanmondi 27 Junction") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )

                Spacer(modifier = Modifier.height(16.dp))

                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Checkbox(
                        checked = agreedToConsent,
                        onCheckedChange = { agreedToConsent = it }
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(
                        text = if (isBangla)
                            "আমি নিশ্চিত করছি যে এই তথ্য সত্য এবং সঠিক উদ্দেশ্যে প্রদান করা হয়েছে।"
                        else
                            "I verify that this report is truthful and free of defamatory content.",
                        fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }

                Spacer(modifier = Modifier.height(20.dp))

                Button(
                    onClick = {
                        isSubmitting = true
                        submissionSuccess = true
                    },
                    enabled = title.isNotBlank() && description.isNotBlank() && landmark.isNotBlank() && agreedToConsent,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(50.dp),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Text(
                        text = if (isBangla) "মডারেশনের জন্য জমা দিন" else "Submit Report for Moderation",
                        fontWeight = FontWeight.Bold,
                        fontSize = 15.sp
                    )
                }

                Spacer(modifier = Modifier.height(30.dp))
            }
        }
    }
}
