import androidx.compose.foundation.layout.Row
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.fosicons.compose.FosIcon
import com.fosicons.compose.FosIconFlip
import com.fosicons.compose.FosIcons
@Composable fun App() = Row {
    FosIcon(FosIcons.Home.Regular, contentDescription = "Home", tint = Color.Blue, size = 64.dp)
    FosIcon(FosIcons.Heart.Filled, contentDescription = null, tint = Color.Red, size = 64.dp)
    FosIcon(FosIcons.Scissors.Regular, contentDescription = null, tint = Color.Black, size = 64.dp, flip = FosIconFlip.Horizontal)
}
