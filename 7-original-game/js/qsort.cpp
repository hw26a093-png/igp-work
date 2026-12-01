#include <iostream>
using namespace std;

void qsort(int s[], int first, int last)
{
    int pivot, i, j, temp;

    if (first < last)
    {
        pivot = s[last];
        i = first;
        j = last - 1;
        while (true)
        {
            while ((i < last) && (s[i] < pivot))
            {
                i += 1;
            }
            while ((j >= first) && (s[j] > pivot))
            {
                j -= 1;
            }
            if (i >= j)
            {
                break;
            }
            temp = s[i];
            s[i] = s[j];
            s[j] = temp;
            i += 1;
            j -= 1;
        }
        temp = s[i];
        s[i] = s[last];
        s[last] = temp;

        cout << "first = " << first << ", last = " << last << endl;
        cout << "s = ";
        for (int k = 0; k < 13; k++)
        {
            cout << s[k] << " ";
        }
        cout << endl
             << endl;

        qsort(s, first, i - 1);
        qsort(s, i + 1, last);
    }
}

void quickSort(int s[], const int N)
{
    qsort(s, 0, N - 1);
}

int main()
{
    int s[] = {4, 5, 2, 11, 6, 10, 1, 9, 3, 0, -1, -2, 12};
    const int N = 13;

    quickSort(s, N);

    for (int k = 0; k < N; k++)
    {
        cout << s[k] << " ";
    }
    cout << "\n";
    return 0;
}

// pivotにならなかった数 2, 1, 3, -2
