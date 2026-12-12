package com.prohori.app.feature.emergency

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * PROHORI Emergency Center Screen
 * Displays verified 24/7 helplines (999, 16163, 109, 1098, 1090)
 * with direct click-to-call, categorization, and bilingual instructions.
 */
data class EmergencyHelplineItem(
    val id: String,
    val nameEn: String,
    val nameBn: String,
    val number: String,
    val category: String,
    val descriptionEn: String,
    val descriptionBn: String,
    val icon: ImageVector,
    val color: Color
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun EmergencyCenterScreen(
    onBackClick: () -> Unit,
    onCallClick: (String) -> Unit
) {
    var isBangla by remember { mutableStateOf(true) }

    val helplines = remember {
        listOf(
            EmergencyHelplineItem(
                id = "999",
                nameEn = "National Emergency Service",
                nameBn = "জাতীয় জরুরি সেবা",
                number = "999",
                category = "Police, Fire, Ambulance",
                descriptionEn = "Toll-free 24/7 emergency dispatch service across Bangladesh.",
                descriptionBn = "বাংলাদেশ পুলিশ, ফায়ার সার্ভিস ও অ্যাম্বুলেন্সের বিনামূল্যে সেবা।",
                icon = Icons.Default.LocalPolice,
                color = Color(0xFFC62828)
            ),
            EmergencyHelplineItem(
                id = "16163",
                nameEn = "Fire Service & Rescue",
                nameBn = "ফায়ার সার্ভিস ও সিভিল ডিফেন্স",
                number = "16163",
                category = "Rescue & Fire",
                descriptionEn = "Direct central control room for fire incidents and river rescue.",
                descriptionBn = "অগ্নিকাণ্ড, উদ্ধার কাজ ও নদী দুর্ঘটনার সরাসরি হটলাইন।",
                icon = Icons.Default.FireTruck,
                color = Color(0xFFE65100)
            ),
            EmergencyHelplineItem(
                id = "109",
                nameEn = "Women & Children Support",
                nameBn = "নারী ও শিশু নির্যাতন প্রতিরোধ সেল",
                number = "109",
                category = "Protection",
                descriptionEn = "Support helpline for violence and harassment prevention.",
                descriptionBn = "সহিংসতা ও হয়রানি প্রতিরোধে সরকারি ২৪/৭ সেল।",
                icon = Icons.Default.Shield,
                color = Color(0xFF6A1B9A)
            ),
            EmergencyHelplineItem(
                id = "1098",
                nameEn = "Child Helpline",
                nameBn = "চাইল্ড হেল্পলাইন",
                number = "1098",
                category = "Child Protection",
                descriptionEn = "Child abuse, runaway, and child rights protection hotline.",
                descriptionBn = "শিশু অধিকার সুরক্ষা ও ঝুঁকিপূর্ণ শিশুদের জরুরি সহায়তা।",
                icon = Icons.Default.ChildCare,
                color = Color(0xFF0277BD)
            ),
            EmergencyHelplineItem(
                id = "1090",
                nameEn = "Disaster Warning Helpline",
                nameBn = "দুর্যোগ তথ্য ও আগাম সংকেত",
                number = "1090",
                category = "Disaster Alert",
                descriptionEn = "IVR-based early weather and cyclone advisory from DDM.",
                descriptionBn = "দুর্যোগ ব্যবস্থাপনা অধিদপ্তর থেকে আবহাওয়া ও সাইক্লোন বার্তা।",
                icon = Icons.Default.WarningAmber,
                color = Color(0xFF00695C)
            )
        )
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        if (isBangla) "জরুরি সেন্টার" else "Emergency Center",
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
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.background
                )
            )
        }
    ) { paddingValues ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
                .padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            item {
                Spacer(modifier = Modifier.height(6.dp))
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    colors = CardDefaults.cardColors(containerColor = Color(0xFFFFEBEE)),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Row(
                        modifier = Modifier.padding(14.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            Icons.Default.Info,
                            contentDescription = null,
                            tint = Color(0xFFC62828),
                            modifier = Modifier.size(24.dp)
                        )
                        Spacer(modifier = Modifier.width(10.dp))
                        Text(
                            text = if (isBangla)
                                "জরুরি পরিস্থিতিতে সরাসরি ফোন নম্বর ট্যাপ করে কল করুন। প্রোটি নম্বর সরকারি ও বিনামূল্যে প্রযোজ্য।"
                            else
                                "Tap any helpline card to initiate a direct call. All lines are officially verified and accessible 24/7.",
                            fontSize = 13.sp,
                            color = Color(0xFF424242),
                            lineHeight = 18.sp
                        )
                    }
                }
                Spacer(modifier = Modifier.height(10.dp))
            }

            items(helplines) { item ->
                HelplineCard(
                    item = item,
                    isBangla = isBangla,
                    onCallClick = { onCallClick(item.number) }
                )
            }

            item {
                Spacer(modifier = Modifier.height(24.dp))
            }
        }
    }
}

@Composable
fun HelplineCard(
    item: EmergencyHelplineItem,
    isBangla: Boolean,
    onCallClick: () -> Unit
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(16.dp))
            .clickable { onCallClick() },
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(52.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(item.color.copy(alpha = 0.12f)),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = item.icon,
                    contentDescription = null,
                    tint = item.color,
                    modifier = Modifier.size(28.dp)
                )
            }

            Spacer(modifier = Modifier.width(14.dp))

            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = if (isBangla) item.nameBn else item.nameEn,
                    fontWeight = FontWeight.Bold,
                    fontSize = 16.sp,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                    text = if (isBangla) item.descriptionBn else item.descriptionEn,
                    fontSize = 12.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    lineHeight = 16.sp
                )
            }

            Spacer(modifier = Modifier.width(10.dp))

            Button(
                onClick = onCallClick,
                colors = ButtonDefaults.buttonColors(containerColor = item.color),
                shape = RoundedCornerShape(20.dp),
                contentPadding = PaddingValues(horizontal = 14.dp, vertical = 6.dp)
            ) {
                Icon(Icons.Default.Call, contentDescription = "Call", modifier = Modifier.size(16.dp))
                Spacer(modifier = Modifier.width(6.dp))
                Text(
                    text = item.number,
                    fontWeight = FontWeight.Bold,
                    fontSize = 14.sp
                )
            }
        }
    }
}
