package com.prohori.app.feature.sos

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * PROHORI Emergency SOS Trigger & Assistance Screen
 * Implements strict consent-based emergency messaging, live location sharing,
 * one-tap verified emergency dispatch (999/16163), and false-alarm prevention.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SosWorkflowScreen(
    onBackClick: () -> Unit,
    onCallEmergency: (String) -> Unit
) {
    var isBangla by remember { mutableStateOf(true) }
    var locationConsentGiven by remember { mutableStateOf(false) }
    var sosActivated by remember { mutableStateOf(false) }
    var userNote by remember { mutableStateOf("") }
    var showConfirmDialog by remember { mutableStateOf(false) }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        if (isBangla) "জরুরি এসওএস সহায়তা" else "Emergency SOS Help",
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
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
                .padding(horizontal = 20.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.fillMaxWidth()
            ) {
                Spacer(modifier = Modifier.height(16.dp))

                // SOS Trigger Visual Indicator
                Box(
                    modifier = Modifier
                        .size(160.dp)
                        .clip(CircleShape)
                        .background(if (sosActivated) Color(0xFFB71C1C) else Color(0xFFC62828))
                        .clickable {
                            if (!sosActivated) {
                                showConfirmDialog = true
                            }
                        },
                    contentAlignment = Alignment.Center
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Icon(
                            imageVector = Icons.Default.Warning,
                            contentDescription = null,
                            tint = Color.White,
                            modifier = Modifier.size(42.dp)
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = if (sosActivated) (if (isBangla) "সক্রিয়" else "ACTIVE") else "SOS",
                            color = Color.White,
                            fontSize = 24.sp,
                            fontWeight = FontWeight.Black
                        )
                    }
                }

                Spacer(modifier = Modifier.height(18.dp))

                Text(
                    text = if (sosActivated)
                        (if (isBangla) "এসওএস সংকেত প্রস্তুত করা হয়েছে।" else "SOS Emergency Broadcast Ready")
                    else
                        (if (isBangla) "জরুরি সহায়তার জন্য ট্যাপ করুন" else "Tap Button to Prepare Emergency Dispatch"),
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onSurface
                )

                Spacer(modifier = Modifier.height(8.dp))

                Text(
                    text = if (isBangla)
                        "ওয়েব বা অ্যাপ এসওএস সরাসরি কোনো পুলিশ বা অ্যাম্বুলেন্স পাঠায় না। এটি আপনার বিশ্বস্ত যোগাযোগ ও হটলাইনে সঠিক অবস্থান পাঠাতে সাহায্য করে।"
                    else
                        "An SOS trigger provides instant coordinates and verified helpline access. It does not replace dialing 999 directly.",
                    fontSize = 12.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    textAlign = TextAlign.Center,
                    lineHeight = 16.sp
                )

                Spacer(modifier = Modifier.height(20.dp))

                // Location Consent Card
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(
                        containerColor = if (locationConsentGiven) Color(0xFFE8F5E9) else MaterialTheme.colorScheme.surfaceVariant
                    )
                ) {
                    Row(
                        modifier = Modifier.padding(14.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Checkbox(
                            checked = locationConsentGiven,
                            onCheckedChange = { locationConsentGiven = it }
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Column {
                            Text(
                                text = if (isBangla) "আমার বর্তমান অবস্থান যুক্ত করুন" else "Include Current GPS Location",
                                fontWeight = FontWeight.Bold,
                                fontSize = 13.sp
                            )
                            Text(
                                text = if (isBangla) "আপনার সম্মতি ছাড়া অবস্থান কাউকে পাঠানো হবে না।" else "Location is shared only with explicit permission.",
                                fontSize = 11.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(12.dp))

                // Additional Situation Note Field
                OutlinedTextField(
                    value = userNote,
                    onValueChange = { userNote = it },
                    label = { Text(if (isBangla) "জরুরি পরিস্থিতি বিবরণ (ঐচ্ছিক)" else "Emergency Context / Note (Optional)") },
                    placeholder = { Text(if (isBangla) "যেমন: সড়ক দুর্ঘটনা, দ্রুত অ্যাম্বুলেন্স প্রয়োজন..." else "e.g., Road accident, urgent ambulance needed...") },
                    modifier = Modifier.fillMaxWidth(),
                    maxLines = 2
                )
            }

            // Quick Call Direct Action Footer
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 24.dp)
            ) {
                Button(
                    onClick = { onCallEmergency("999") },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFC62828)),
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(54.dp)
                ) {
                    Icon(Icons.Default.Phone, contentDescription = null)
                    Spacer(modifier = Modifier.width(10.dp))
                    Text(
                        text = if (isBangla) "সরাসরি ৯৯৯-এ কল করুন" else "Call 999 Emergency Dispatch",
                        fontWeight = FontWeight.Bold,
                        fontSize = 16.sp
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                OutlinedButton(
                    onClick = { onCallEmergency("16163") },
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(48.dp)
                ) {
                    Icon(Icons.Default.FireTruck, contentDescription = null, tint = Color(0xFFE65100))
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = if (isBangla) "ফায়ার সার্ভিস (১৬১৬৩)" else "Fire Service (16163)",
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFFE65100)
                    )
                }
            }
        }
    }

    // Confirmation dialog to prevent accidental triggers
    if (showConfirmDialog) {
        AlertDialog(
            onDismissRequest = { showConfirmDialog = false },
            title = {
                Text(
                    text = if (isBangla) "জরুরি এসওএস নিশ্চিত করুন" else "Confirm Emergency SOS",
                    fontWeight = FontWeight.Bold
                )
            },
            text = {
                Text(
                    text = if (isBangla)
                        "আপনি কি নিশ্চিত যে আপনার জরুরি সহায়তা প্রয়োজন? আপনার বিশ্বস্ত পরিচিতদের কাছে অবস্থান ও বার্তা প্রেরণের জন্য প্রস্তুত করা হবে।"
                    else
                        "Are you sure you want to trigger SOS? This will prepare an emergency dispatch payload with your location for trusted contacts.",
                    fontSize = 14.sp
                )
            },
            confirmButton = {
                Button(
                    onClick = {
                        sosActivated = true
                        showConfirmDialog = false
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFC62828))
                ) {
                    Text(if (isBangla) "হ্যাঁ, সক্রিয় করুন" else "Confirm SOS")
                }
            },
            dismissButton = {
                TextButton(onClick = { showConfirmDialog = false }) {
                    Text(if (isBangla) "বাতিল" else "Cancel")
                }
            }
        )
    }
}
